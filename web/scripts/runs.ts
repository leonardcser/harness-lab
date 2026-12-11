// Adds the page of each run to the built site, so that a link to a run keeps
// showing that run when newer ones come:
//
//   bench/runs/ID/  this build's resources page for its run, and the frozen
//                   page of each older run, from data/bench/ID/site
//   suite/runs/ID/  this build's suite page for its run, and the frozen page
//                   of each older run, from data/suite/ID/site
//
// bench/runs.json and suite/runs.json name the latest run, which the frozen
// pages read to say that a newer run exists. bench/ itself leads to the live
// page.
import { cp, readdir, rm } from "node:fs/promises";
import { href } from "../src/lib/route";
import { SITE, SITE_PATH } from "../src/lib/site";

const data = new URL("../../data/", import.meta.url).pathname;
const dist = new URL("../dist/", import.meta.url).pathname;
const built = (path: string) =>
  Bun.file(new URL(`../src/data/${path}`, import.meta.url).pathname).json();

/** The folders in `dir` that hold a frozen page. */
const frozen = async (dir: string) =>
  (await readdir(dir, { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((id) => Bun.file(`${dir}${id}/site/index.html`).size)
    .sort();

// Bench: the run of this build gets this build's page. Older runs need their
// frozen page, which `bun run freeze` makes before a newer run comes.
const { id: bench } = (await built("bench/run.json")) as { id: string };
const benchRuns = (await readdir(`${data}bench`, { withFileTypes: true }))
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .filter((id) => Bun.file(`${data}bench/${id}/manifest.json`).size)
  .sort();
const benchFrozen = new Set(await frozen(`${data}bench/`));
const benchPage = `${dist}bench/runs/${bench}/`;
await rm(benchPage, { recursive: true, force: true });
if (benchFrozen.has(bench) && !process.env.RUN_BENCH) {
  await cp(`${data}bench/${bench}/site`, benchPage, { recursive: true });
} else {
  await Bun.write(
    `${benchPage}index.html`,
    (await Bun.file(`${dist}resources/index.html`).text()).replace(
      "<head>",
      '<head><meta name="robots" content="noindex" />',
    ),
  );
}
const benchMissing: string[] = [];
for (const id of benchRuns) {
  if (id === bench) continue;
  if (benchFrozen.has(id))
    await cp(`${data}bench/${id}/site`, `${dist}bench/runs/${id}`, {
      recursive: true,
    });
  else benchMissing.push(id);
}
// A build of an older run, which `bun run freeze` makes, lacks the others.
if (benchMissing.length && !process.env.RUN_BENCH)
  throw new Error(
    `No frozen page for bench run ${benchMissing.join(", ")}, so its links would break. Freeze it: bun run freeze`,
  );
await Bun.write(
  `${dist}bench/runs.json`,
  JSON.stringify({ latest: benchRuns.at(-1) }),
);
const resources = href("bench");
await Bun.write(
  `${dist}bench/index.html`,
  `<!doctype html>
<meta charset="utf-8" />
<title>Resource bench - harness lab</title>
<meta http-equiv="refresh" content="0; url=${resources}" />
<link rel="canonical" href="${new URL(resources, SITE)}" />
<a href="${resources}">Resource bench</a>
`,
);

// Suite: the run of this build gets this build's page. Older runs need their
// frozen page, which `bun run freeze` makes before a newer run comes.
const { id: suite } = (await built("suite.json")) as { id: string };
const exports = (await readdir(`${data}suite`))
  .filter((name) => name.endsWith(".json"))
  .map((name) => name.slice(0, -5))
  .sort();
const suiteFrozen = new Set(await frozen(`${data}suite/`));
const runPath = (id: string) => `${SITE_PATH}suite/runs/${id}/`;

const page = `${dist}suite/runs/${suite}/`;
await rm(page, { recursive: true, force: true });
await cp(`${dist}suite/evidence`, `${page}evidence`, { recursive: true });
await Bun.write(
  `${page}index.html`,
  (await Bun.file(`${dist}suite/index.html`).text())
    .replaceAll(`${SITE_PATH}suite/evidence/`, `${runPath(suite)}evidence/`)
    .replace("<head>", '<head><meta name="robots" content="noindex" />'),
);
const missing: string[] = [];
for (const id of exports) {
  if (id === suite) continue;
  if (suiteFrozen.has(id))
    await cp(`${data}suite/${id}/site`, `${dist}suite/runs/${id}`, {
      recursive: true,
    });
  else missing.push(id);
}
// A build of an older run, which `bun run freeze` makes, lacks the others.
if (missing.length && !process.env.RUN_SUITE)
  throw new Error(
    `No frozen page for suite run ${missing.join(", ")}, so its links would break. Freeze it: bun run freeze`,
  );
await Bun.write(
  `${dist}suite/runs.json`,
  JSON.stringify({ latest: exports.at(-1) }),
);

console.log(`runs: bench ${benchRuns.join(", ")}; suite ${exports.join(", ")}`);
