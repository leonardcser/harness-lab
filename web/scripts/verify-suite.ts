import { isDeepStrictEqual } from "node:util";
import type { Suite } from "../src/suite/suite";

export type Export = Omit<Suite, "id"> & {
  run: Suite["run"] & { finished: string; source_sha256: string };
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
  const seen = new Map<string, string>();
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
    seen.set(
      key,
      JSON.stringify([
        r.variant,
        r.result,
        r.result === "label" ? r.summary : null,
      ]),
    );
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
  for (const [key, value] of a)
    if (b.get(key) !== value) throw new Error(`Suite verdict differs: ${key}`);
  return a.size;
}
