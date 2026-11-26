// Freezes the page of a run into data/STUDY/ID/site, with the assets it needs,
// so that its link keeps working after newer runs come.
//
//   bun run freeze                 every run but the newest that has no frozen
//                                  page, of each study
//   bun run freeze STUDY [ID ...]  those runs of a study, also the newest,
//                                  before a newer one comes
//
// Each run builds the site with RUN_SUITE=ID or RUN_BENCH=ID and keeps its
// STUDY/runs/ID/.
import { $ } from "bun";
import { cp, readdir, rm } from "node:fs/promises";
import { SITE_PATH } from "../src/lib/site";

const data = new URL("../../data/", import.meta.url).pathname;
const dist = new URL("../dist/", import.meta.url).pathname;

/** The runs of a study: a suite run is an export, a bench run a folder. */
const STUDIES = {
  suite: {
    env: "RUN_SUITE",
    runs: async () =>
      (await readdir(`${data}suite`))
        .filter((name) => name.endsWith(".json"))
        .map((name) => name.slice(0, -5)),
  },
  bench: {
    env: "RUN_BENCH",
    runs: async () =>
      (await readdir(`${data}bench`)).filter(
        (id) => Bun.file(`${data}bench/${id}/manifest.json`).size,
      ),
  },
};
type Study = keyof typeof STUDIES;

const [named, ...ids_named] = process.argv.slice(2);
if (named && !(named in STUDIES))
  throw new Error(`Unknown study ${named}: use suite or bench`);
const chosen = named ? [named as Study] : (Object.keys(STUDIES) as Study[]);

let frozen = 0;
for (const study of chosen) {
  const { env, runs } = STUDIES[study];
  const all = (await runs()).sort();
  const done = (id: string) =>
    Bun.file(`${data}${study}/${id}/site/index.html`).size > 0;
  const ids = ids_named.length
    ? ids_named
    : all.slice(0, -1).filter((id) => !done(id));
  for (const id of ids) {
    if (!all.includes(id)) throw new Error(`No ${study} run ${id}`);
    await $`bun run build`.env({ ...process.env, [env]: id });
    const site = `${data}${study}/${id}/site/`;
    await rm(site, { recursive: true, force: true });
    await cp(`${dist}${study}/runs/${id}`, site, { recursive: true });
    await cp(`${dist}_astro`, `${site}_astro`, { recursive: true });
    // The assets of the page are its own, as later builds change theirs.
    const own = `${SITE_PATH}${study}/runs/${id}/_astro/`;
    for await (const path of new Bun.Glob("**/*.{html,css,js}").scan(site)) {
      const file = Bun.file(site + path);
      const text = await file.text();
      const next = text.replaceAll(`${SITE_PATH}_astro/`, own);
      if (next !== text) await Bun.write(file, next);
    }
    console.log(`freeze: ${study} run ${id} in ${site}`);
    frozen++;
  }
}
if (frozen) await $`bun run build`;
else console.log("freeze: every older run is frozen");
