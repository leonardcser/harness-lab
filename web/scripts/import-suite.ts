// bun scripts/import-suite.ts ID PRIMARY.json REPEAT.json
import { $ } from "bun";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { compareCoverage, loadSuite, verifySuite } from "./verify-suite";
import { loadRegistry, requireHarnesses } from "./harnesses";

const [id, primary, repeat, option, ...extra] = process.argv.slice(2);
if (
  extra.length ||
  (option !== undefined && option !== "--accept-coverage-change") ||
  !id ||
  !primary ||
  !repeat ||
  !/^\d{4}-\d{2}-\d{2}(?:-[a-zA-Z0-9-]+)?$/.test(id)
)
  throw new Error(
    "Usage: bun scripts/import-suite.ts YYYY-MM-DD[-ID] PRIMARY.json REPEAT.json [--accept-coverage-change]",
  );
const root = new URL("../../", import.meta.url).pathname;
const dir = `${root}data/suite`;
const latest = (await readdir(dir))
  .filter((f) => f.endsWith(".json"))
  .sort()
  .at(-1)
  ?.slice(0, -5);
if (latest && latest >= id) throw new Error(`Choose a new ID after ${latest}`);
const a = await Bun.file(primary).text(),
  b = await Bun.file(repeat).text();
const first = JSON.parse(a);
const { rows, verified } = verifySuite(first, JSON.parse(b));
const registry = await loadRegistry(`${root}harnesses`);
requireHarnesses(registry.ids, Object.keys(first.harnesses), "Suite export");
console.log(
  `${verified.matched} matching verdicts, ${verified.unstable} unstable`,
);
const previous = latest && (await loadSuite(dir, latest)).pair;
if (previous) {
  const { gained, lost, alerts } = compareCoverage(previous.rows, rows);
  console.log(`Coverage vs ${latest}: ${gained} gained, ${lost.length} lost`);
  for (const key of lost) console.log(`  - ${key}`);
  if (alerts.length) {
    console.warn(alerts.join("\n"));
    if (!option)
      throw new Error(
        "Review coverage before importing. For an intentional change, rerun with --accept-coverage-change.",
      );
  }
}
// Freeze only after validation, before making the new primary discoverable.
if (latest && !(await Bun.file(`${dir}/${latest}/site/index.html`).exists()))
  await $`bun run freeze suite ${latest}`.cwd(`${root}web`);
await mkdir(`${dir}/${id}`);
await writeFile(`${dir}/${id}/repeat.json`, b, { flag: "wx" });
await writeFile(`${dir}/${id}.json`, a, { flag: "wx" });
console.log(`Imported ${id}. Run bun run build to refresh the site.`);
