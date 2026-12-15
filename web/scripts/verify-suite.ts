import { isDeepStrictEqual } from "node:util";
import type { Row, Suite } from "../src/suite/suite";
import { graded as isGraded, incomplete } from "../src/suite/summary";

export type Export = Omit<Suite, "id"> & {
  run: Suite["run"] & {
    finished: string;
    source_sha256: string;
    selection?: string[];
  };
};

// Compare the same identities as harness-suite/dev/compare.py. Row order,
// timings and diagnostic text can change. A descriptive label is a verdict.
function verdicts(data: Export) {
  const { commit, source_sha256, started, finished, profile } = data.run;
  if (
    !commit ||
    !/^[a-f0-9]{40}$/.test(commit) ||
    !/^[a-f0-9]{64}$/.test(source_sha256) ||
    profile ||
    !(Date.parse(started) < Date.parse(finished))
  )
    throw new Error("Expected a finished full suite run from a clean commit");
  const agents = new Set(Object.keys(data.harnesses));
  if (data.run.selection !== undefined)
    throw new Error("Selected Suite runs are for local comparison only");
  for (const id of agents) {
    if (
      !data.harnesses[id]?.version ||
      Object.hasOwn(data.run.excluded ?? {}, id)
    )
      throw new Error(`Invalid harness ${id}`);
  }
  const declared = new Set(
    data.checks.flatMap((c) => c.variants.map((v) => `${c.id}/${v}`)),
  );
  const variants = new Set(declared);
  const checks = new Set(data.checks.map((c) => c.id));
  for (const area of data.spec)
    for (const section of area.sections)
      for (const item of section.cases)
        if (item.status === "done" && !checks.has(item.check))
          throw new Error(`Missing check ${item.check}`);
  const seen = new Map<string, Row>();
  for (const r of data.rows) {
    const key = [r.harness, r.api, r.tools, r.case, r.check].join("/");
    const variant = `${r.check}/${r.variant}`;
    if (
      !r.case ||
      !["chat", "responses", "anthropic"].includes(r.api) ||
      !["mcp", "native", "none"].includes(r.tools) ||
      typeof r.summary !== "string" ||
      typeof r.detail !== "string" ||
      !Object.hasOwn(data.harnesses, r.harness) ||
      !declared.has(variant) ||
      seen.has(key) ||
      !["pass", "fail", "gap", "unsupported", "skip", "label"].includes(
        r.result,
      )
    )
      throw new Error(`Invalid or duplicate suite result: ${key}`);
    seen.set(key, r);
    variants.delete(variant);
    if (r.result !== "skip") agents.delete(r.harness);
  }
  if (!seen.size || variants.size || agents.size)
    throw new Error("Incomplete suite coverage");
  return seen;
}

export function verifySuite(first: Export, repeat: Export) {
  const a = verdicts(first),
    b = verdicts(repeat);
  const plan = ({
    run: { started, finished, ...revision },
    harnesses,
    checks,
    spec,
  }: Export) => ({ revision, harnesses, checks, spec });
  if (!isDeepStrictEqual(plan(first), plan(repeat)))
    throw new Error("Suite sources, harnesses, exclusions or checks differ");
  if (!(Date.parse(first.run.finished) <= Date.parse(repeat.run.started)))
    throw new Error("Expected two sequential runs, primary first");
  if (a.size !== b.size) throw new Error("Suite row counts differ");
  const rows: Row[] = [];
  let unstable = 0;
  for (const [key, left] of a) {
    const right = b.get(key);
    if (!right || left.variant !== right.variant)
      throw new Error(`Suite row identity differs: ${key}`);
    if (
      left.result === right.result &&
      (left.result !== "label" || left.summary === right.summary)
    ) {
      rows.push(left);
      continue;
    }
    unstable++;
    rows.push({
      ...left,
      result: "unstable",
      summary: "unstable",
      detail: `First run: ${observation(left)}. Repeat: ${observation(right)}.`,
    });
  }
  return { rows, verified: { matched: rows.length - unstable, unstable } };
}

export async function loadSuite(dir: string, id: string) {
  const suite: Export = await Bun.file(`${dir}/${id}.json`).json();
  const repeat = Bun.file(`${dir}/${id}/repeat.json`);
  if (await repeat.exists())
    return { suite, pair: verifySuite(suite, await repeat.json()) };
  // Only the two historical releases predate paired exports.
  if (!["2026-11-25", "2026-11-27"].includes(id))
    throw new Error(`Missing ${id}/repeat.json. Import both Suite exports.`);
  return { suite, pair: null };
}

// One fully graded variant per harness, regardless of routes or case count.
function coverage(rows: Row[]) {
  const graded = new Set<string>();
  const partial = new Set<string>();
  for (const r of rows) {
    const key = `${r.harness}/${r.check}/${r.variant}`;
    if (incomplete(r.result)) partial.add(key);
    if (isGraded(r.result)) graded.add(key);
  }
  for (const key of partial) graded.delete(key);
  return graded;
}

export function compareCoverage(previous: Row[], current: Row[]) {
  const before = coverage(previous),
    after = coverage(current);
  const lost = [...before].filter((key) => !after.has(key)).sort();
  const gained = after.size - before.size + lost.length;
  const agents = new Set(current.map((r) => r.harness));
  const alerts: string[] = [];
  // New coverage must not mask losses on existing variants.
  if (lost.length && lost.length >= before.size * 0.05)
    alerts.push(`overall: lost ${lost.length}/${before.size}`);
  for (const id of new Set(previous.map((r) => r.harness))) {
    if (!agents.has(id)) {
      alerts.push(`${id}: missing harness`);
      continue;
    }
    const belongs = (key: string) => key.startsWith(`${id}/`);
    const missing = lost.filter(belongs).length;
    if (!missing) continue;
    const total = [...before].filter(belongs).length;
    if (missing >= total * 0.1) alerts.push(`${id}: lost ${missing}/${total}`);
  }
  return { gained, lost, alerts };
}

function observation(row: Row) {
  const summary =
    row.summary && row.summary !== row.result ? ` (${row.summary})` : "";
  return `${row.result}${summary}${row.detail ? `: ${row.detail}` : ""}`.replace(
    /\.$/,
    "",
  );
}
