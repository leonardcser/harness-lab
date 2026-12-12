import { expect, test } from "bun:test";
import { verifySuite, type Export } from "./verify-suite";

function run(hour: number): Export {
  const row = {
    harness: "a",
    api: "chat",
    tools: "none",
    case: "c/a",
    check: "c",
    variant: "a",
    summary: "pass",
    result: "pass",
    detail: "",
  } as const;
  return {
    run: {
      started: `2026-01-01T0${hour}:00:00Z`,
      finished: `2026-01-01T0${hour}:05:00Z`,
      commit: "a".repeat(40),
      source_sha256: "b".repeat(64),
    },
    harnesses: {
      a: {
        title: "A",
        repo: null,
        tag_prefix: "v",
        runs_in: "image",
        version: "1",
      },
    },
    spec: [],
    checks: [
      {
        id: "c",
        title: "C",
        description: "",
        level: "required",
        variants: ["a", "b"],
      },
    ],
    rows: [
      row,
      {
        ...row,
        variant: "b",
        case: "c/b",
        result: "label",
        summary: "described",
      },
    ],
  };
}

test("suite comparison ignores order and diagnostic details, not labels", () => {
  const a = run(1),
    b = run(2);
  b.rows.reverse();
  b.rows[0]!.detail = "timing";
  expect(verifySuite(a, b)).toBe(2);
  b.rows[0]!.summary = "different";
  expect(() => verifySuite(a, b)).toThrow(/verdict differs/);
});
test("suite comparison rejects changed plans, missing evidence, duplicates and overlapping runs", () => {
  for (const change of [
    (b: Export) => (b.harnesses.a!.version = "2"),
    (b: Export) => (b.run.commit = "c".repeat(40)),
    (b: Export) => (b.run.profile = "core" as const),
    (b: Export) => (b.run.source_sha256 = "d".repeat(64)),
    (b: Export) => (b.run.finished = ""),
    (b: Export) => (b.run.excluded = { x: "missing control" }),
    (b: Export) => b.rows.pop(),
    (b: Export) => b.rows.push(b.rows[0]!),
    (b: Export) => (b.rows[0]!.result = "error" as const),
    (b: Export) => (b.rows[0]!.result = "skip" as const),
    (b: Export) => (b.run.started = run(1).run.started),
  ]) {
    const b = run(2);
    change(b);
    expect(() => verifySuite(run(1), b)).toThrow();
  }
});
