// Copies the data of each study from ../data into src/data, which the site
// imports at build time. It keeps only what the site reads, as the site
// bundles it. Files change only when their content does, so a dev server
// reloads once.
//
//   data/codebase/<id>.json  one file per harness, from codebase/collect.py
//   data/suite/<id>.json    one export per run of harness-suite
//   data/bench/<id>/        one full workload run
//   data/bench-quick/<id>/  one launch and installation run
//
// RUN_SUITE and RUN_BENCH pick a run, the newest by default.
//
// A study whose data is missing or in an older format keeps the files it had
// in src/data, so the site runs while new data is collected. With --strict,
// as for a build, it is an error.
import { mkdir, readdir, rm } from "node:fs/promises";
import { loadRegistry, loadReviews, requireHarnesses } from "./harnesses";
import { quickResults, validateQuick } from "./quick";
import { verifySuite, type Export } from "./verify-suite";

// The format of the codebase data that src/codebase/data.ts reads: FORMAT in
// codebase/data.py.
const FORMAT = 1;

const root = new URL("../../", import.meta.url).pathname;
const data = `${root}data/`;
const out = new URL("../src/data/", import.meta.url).pathname;
const strict = process.argv.includes("--strict");

type Json = Record<string, any>;
/** The files of src/data, by path. */
const files = new Map<string, unknown>();
const registry = await loadRegistry(`${root}harnesses`);
const { reviews, profiles } = await loadReviews(
  new URL("../src/harnesses/reviews/", import.meta.url).pathname,
  registry.ids,
);
files.set("harnesses.json", registry.harnesses);
files.set("harness-marks.json", registry.marks);
files.set("harness-reviews.json", reviews);
files.set("harness-features.json", profiles);
files.set(
  "github-stars.json",
  await Bun.file(`${data}github-stars.json`).json(),
);
/** What the home page shows of each study: the day of its data, and the
 * headline numbers of each harness it covers. Each study loads its own data
 * apart. */
const home: Record<
  string,
  { date: string; checks?: number; agents: Record<string, (number | null)[]> }
> = {};

// Pass only the time series and latest language counts to the page build.
async function codebase() {
  const ids = (await readdir(`${root}codebase/harnesses`))
    .filter((name) => name.endsWith(".toml"))
    .map((name) => name.slice(0, -5))
    .sort();
  const missing = [];
  for (const id of ids)
    if (!(await Bun.file(`${data}codebase/${id}.json`).exists()))
      missing.push(id);
  if (missing.length)
    throw new Error(
      `No codebase data for ${missing.join(", ")}. Collect it: cd codebase && uv run collect.py`,
    );
  const stale: string[] = [];
  const overview = [];
  for (const id of ids) {
    const harness: Json = await Bun.file(`${data}codebase/${id}.json`).json();
    if (String(harness.version).split("/")[0] !== String(FORMAT))
      stale.push(`${id} (${harness.version})`);
    const languages = Object.entries(
      harness.languages.lines as Record<string, number[]>,
    );
    const { repo, tip, date, daily, weekly } = harness;
    const { day, total, source, tests, comments } = daily;
    overview.push({
      id,
      repo,
      tip,
      date,
      daily: { day, total, source, tests, comments },
      weekly,
      languages: languages.map(([name, values]) => ({
        name,
        lines: values.at(-1),
      })),
    });
  }
  if (stale.length)
    throw new Error(
      `Codebase data not in format ${FORMAT}: ${stale.join(", ")}. Collect it again: cd codebase && uv run collect.py`,
    );
  files.set("codebase/overview.json", overview);
  home.codebase = {
    date: overview
      .map((h) => String(h.date))
      .sort()
      .at(-1)!,
    agents: {},
  };
}

// Suite: the export of a run.
async function suite() {
  const ids = (await readdir(`${data}suite`))
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.slice(0, -5))
    .sort();
  const id = process.env.RUN_SUITE ?? ids.at(-1);
  if (!id || !ids.includes(id))
    throw new Error(
      `No suite export ${id ?? ""} in ${data}suite. Use bun scripts/import-suite.ts ID PRIMARY.json REPEAT.json`,
    );
  const suite: Export = await Bun.file(`${data}suite/${id}.json`).json();
  const repeat = Bun.file(`${data}suite/${id}/repeat.json`);
  const verified = (await repeat.exists())
    ? verifySuite(suite, await repeat.json())
    : null;
  // Only the two historical releases predate paired exports.
  if (!verified && !["2026-11-25", "2026-11-27"].includes(id))
    throw new Error(`Missing ${id}/repeat.json. Import both Suite exports.`);
  files.set("suite.json", { ...suite, id, verified });
  home.suite = {
    date: String(suite.run.started).slice(0, 10),
    checks: suite.checks.length,
    agents: {},
  };
}

// Bench: a run, with only the fields that src/bench/data.ts declares.
async function bench() {
  const runs = (await readdir(`${data}bench`))
    .filter((id) => Bun.file(`${data}bench/${id}/manifest.json`).size)
    .sort();
  const run = process.env.RUN_BENCH ?? runs.at(-1);
  if (!run)
    throw new Error(
      `No bench run in ${data}bench. Copy manifest.json, summary.json and profile.json of a run of harness-resource-bench to data/bench/ID/`,
    );
  const pick = (o: Json, ...keys: string[]) =>
    Object.fromEntries(keys.map((k) => [k, o[k]]));
  const map = (o: Json, f: (v: Json) => Json) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
  const TRIM = {
    "manifest.json": (m) => ({
      config: {
        versions: m.config.versions,
        images: {
          agents: map(m.config.images.agents, (a) =>
            pick(a, "version", "measured_version", "install_bytes"),
          ),
        },
        seed: m.config.seed,
      },
      machine: pick(m.machine, "cpu", "kernel", "podman"),
      started_utc: m.started_utc,
      commit: m.commit,
    }),
    "summary.json": (s) => pick(s, "planned", "groups", "canary"),
    "profile.json": (p) => p,
  } satisfies Record<string, (o: Json) => Json>;
  let date = "";
  for (const [name, trim] of Object.entries(TRIM)) {
    const file = Bun.file(`${data}bench/${run}/${name}`);
    if (!(await file.exists()))
      throw new Error(`No ${name} in ${data}bench/${run}`);
    const raw = await file.json();
    if (name === "summary.json" && !raw.complete)
      throw new Error(`Incomplete full benchmark: ${run}`);
    if (
      name === "manifest.json" &&
      (raw.config.smoke ||
        raw.config.subset ||
        (raw.config.profile && raw.config.profile !== "full") ||
        Object.values(raw.config.tiers ?? {}).some((tier) => tier !== "full"))
    )
      throw new Error(`Expected a full benchmark: ${run}`);
    const json = trim(raw);
    if (name === "manifest.json") date = json.started_utc.slice(0, 10);
    files.set(`bench/${name}`, json);
  }
  files.set("bench/run.json", { id: run, date });
  home.bench = { date, agents: {} };

  // Archived workloads never inherit launch results from a later date.
  let quick = null;
  if (!process.env.RUN_BENCH) {
    const dir = `${data}bench-quick/`;
    const ids = (
      await readdir(dir, { withFileTypes: true }).catch((error) => {
        if (error.code !== "ENOENT") throw error;
        return [];
      })
    )
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
      .reverse();
    for (const id of ids) {
      const manifestFile = Bun.file(`${dir}${id}/manifest.json`);
      const summaryFile = Bun.file(`${dir}${id}/summary.json`);
      if (!(await manifestFile.exists()) || !(await summaryFile.exists()))
        continue;
      const manifest = await manifestFile.json();
      const summary = await summaryFile.json();
      if (
        !summary.planned ||
        summary.planned !== manifest.config.plan.length ||
        summary.finished !== summary.planned ||
        !manifest.commit ||
        manifest.config.smoke ||
        manifest.config.subset !== false ||
        manifest.config.profile !== "quick"
      )
        continue;
      requireHarnesses(
        registry.ids,
        Object.keys(manifest.config.versions),
        "Quick benchmark",
      );
      validateQuick(manifest.config);
      quick = {
        id,
        manifest: TRIM["manifest.json"](manifest),
        summary: {
          ...TRIM["summary.json"](summary),
          ...quickResults(manifest.config.plan, summary.runs, summary.groups),
        },
      };
      break;
    }
  }
  files.set("bench/quick.json", quick);
}

/** The paths in src/data below `dir`. */
async function written(dir: string): Promise<string[]> {
  const entries = await readdir(out, {
    recursive: true,
    withFileTypes: true,
  }).catch(() => []);
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.slice(out.length))
    .filter((path) => path.startsWith(dir));
}

const before = await Bun.file(`${out}home.json`)
  .json()
  .catch(() => ({}));
const STUDIES = { codebase, suite, bench };
for (const [study, load] of Object.entries(STUDIES)) {
  try {
    await load();
  } catch (error) {
    // The files of the study: codebase/, suite.json, bench/.
    const kept = await written(study === "suite" ? "suite.json" : `${study}/`);
    if (strict || !kept.length || !before[study]) throw error;
    console.warn(
      `data: ${(error as Error).message}\ndata: ${study} keeps the data it had.`,
    );
    for (const path of kept) files.set(path, await Bun.file(out + path).json());
    home[study] = before[study];
  }
}

const overview = files.get("codebase/overview.json") as { id: string }[];
const suiteExport = files.get("suite.json") as {
  harnesses: Record<string, unknown>;
};
const manifest = files.get("bench/manifest.json") as {
  config: {
    versions: Record<string, string>;
    images: { agents: Record<string, unknown> };
  };
};
requireHarnesses(
  registry.ids,
  overview.map(({ id }) => id),
  "Codebase data",
);
requireHarnesses(
  registry.ids,
  Object.keys(suiteExport.harnesses),
  "Suite export",
);
requireHarnesses(
  registry.ids,
  [
    ...Object.keys(manifest.config.versions),
    ...Object.keys(manifest.config.images.agents),
  ],
  "Resources manifest",
);

async function write(path: string, json: unknown) {
  files.set(path, json);
  const content = JSON.stringify(json);
  const file = Bun.file(out + path);
  if ((await file.exists()) && (await file.text()) === content) return;
  await mkdir(`${out}${path}`.replace(/[^/]+$/, ""), { recursive: true });
  await Bun.write(file, content);
}
for (const [path, json] of files) await write(path, json);

// The headline numbers, by the code of each study, which reads the files
// above.
{
  const suite = await import("../src/suite/suite");
  const cells = suite.index(suite.SUITE.rows);
  for (const agent of suite.AGENTS) {
    const { count } = suite.summaryOf(agent, cells);
    home.suite!.agents[agent] = [count.fail, count.gap];
  }
  const bench = await import("../src/bench/data");
  const launches = bench.QUICK ?? bench.RUN;
  const { startup, cold } = bench.launchData(bench.RUN, bench.QUICK);
  home.bench!.date = launches.manifest.started_utc.slice(0, 10);
  for (const agent of bench.agentsOf(launches.manifest)) {
    const seconds = startup.get(agent)?.metrics.input_ready_seconds?.median;
    const bytes = cold.get(agent)?.metrics.pss_bytes?.median;
    if (seconds !== undefined || bytes !== undefined)
      home.bench!.agents[agent] = [seconds ?? null, bytes ?? null];
  }
  const { harnesses, period } = await import("../src/codebase/data");
  const { recentActivity } = await import("../src/codebase/model");
  for (const h of harnesses)
    home.codebase!.agents[h.id] = [
      h.daily.at(-1)?.total ?? null,
      recentActivity(h, period)?.commits ?? null,
    ];
}
await write("home.json", home);
// Leave no file of an older layout behind.
for (const path of await written(""))
  if (!files.has(path)) await rm(out + path);
console.log(`data: ${[...files.keys()].join(", ")}`);
