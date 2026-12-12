// bun scripts/import-suite.ts ID PRIMARY.json REPEAT.json
import { $ } from "bun";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { verifySuite } from "./verify-suite";
import { loadRegistry, requireHarnesses } from "./harnesses";

const [id, primary, repeat] = process.argv.slice(2);
if (
  !id ||
  !primary ||
  !repeat ||
  !/^\d{4}-\d{2}-\d{2}(?:-[a-zA-Z0-9-]+)?$/.test(id)
)
  throw new Error(
    "Usage: bun scripts/import-suite.ts YYYY-MM-DD[-ID] PRIMARY.json REPEAT.json",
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
const count = verifySuite(first, JSON.parse(b));
const registry = await loadRegistry(`${root}harnesses`);
requireHarnesses(registry.ids, Object.keys(first.harnesses), "Suite export");
console.log(`${count} verdicts match across two runs`);
// Freeze only after validation, before making the new primary discoverable.
if (latest && !(await Bun.file(`${dir}/${latest}/site/index.html`).exists()))
  await $`bun run freeze suite ${latest}`.cwd(`${root}web`);
await mkdir(`${dir}/${id}`);
await writeFile(`${dir}/${id}/repeat.json`, b, { flag: "wx" });
await writeFile(`${dir}/${id}.json`, a, { flag: "wx" });
console.log(`Imported ${id}. Run bun run build to refresh the site.`);
