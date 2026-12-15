import { expect, test } from "bun:test";
import { compareCoverage, verifySuite, type Export } from "./verify-suite";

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

test("a matching local selection cannot replace a complete campaign", () => {
  const a = run(1),
    b = run(2);
  a.run.selection = b.run.selection = ["a"];
  expect(() => verifySuite(a, b)).toThrow("local");
});

test("coverage counts variants once and reports isolated losses without blocking", () => {
  const rows = Array.from({ length: 100 }, (_, i) => ({
    ...run(1).rows[0]!,
    variant: String(i),
  }));
  const before = [...rows, { ...rows[0]!, api: "responses" as const }];
  const current = [
    ...rows,
    { ...rows[0]!, result: "skip" as const },
    { ...rows[1]!, result: "unstable" as const },
  ];
  current[2] = { ...rows[2]!, result: "fail" };
  expect(compareCoverage(before, current)).toEqual({
    lost: ["a/c/0", "a/c/1"],
    gained: 0,
    alerts: [],
  });
  expect(compareCoverage(current, before)).toEqual({
    lost: [],
    gained: 2,
    alerts: [],
  });
});

test("coverage flags overall loss, concentrated loss and a missing harness despite gains", () => {
  const variants = (harness: string, n: number) =>
    Array.from({ length: n }, (_, i) => ({
      ...run(1).rows[0]!,
      harness,
      variant: String(i),
    }));
  const before = [...variants("a", 80), ...variants("b", 20)];
  expect(
    compareCoverage(before, [...before.slice(5), ...variants("c", 50)]).alerts,
  ).toEqual(["overall: lost 5/100"]);
  expect(compareCoverage(before, before.slice(0, -2)).alerts).toEqual([
    "b: lost 2/20",
  ]);
  expect(compareCoverage(before, variants("a", 100)).alerts).toContain(
    "b: missing harness",
  );
});

test("suite comparison ignores order and diagnostic details, not labels", () => {
  const a = run(1),
    b = run(2);
  b.rows.reverse();
  b.rows[0]!.detail = "timing";
  b.rows[1]!.summary = "equivalent";
  expect(verifySuite(a, b).verified).toEqual({ matched: 2, unstable: 0 });
  b.rows[0]!.summary = "different";
  const { rows, verified } = verifySuite(a, b);
  expect(verified).toEqual({ matched: 1, unstable: 1 });
  expect(rows[1]!.result).toBe("unstable");
  expect(rows[1]!.detail).toContain("described");
  expect(rows[1]!.detail).toContain("different");
  expect(a.rows[1]!.result).toBe("label");
  expect(b.rows[0]!.result).toBe("label");
});
test("paired observations retain both outcomes, including skips", () => {
  const a = run(1),
    b = run(2);
  b.rows[0]!.result = "fail";
  b.rows[0]!.summary = "changed";
  b.rows[0]!.detail = "Missing the last line.";
  const pair = verifySuite(a, b);
  expect(pair.rows[0]!.result).toBe("unstable");
  expect(pair.rows[0]!.detail).toContain(
    "First run: pass. Repeat: fail (changed): Missing the last line.",
  );
  b.rows[0]!.result = "skip";
  expect(verifySuite(a, b).rows[0]!.result).toBe("unstable");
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
    (b: Export) => (b.rows[0]!.result = "unstable" as const),
    (b: Export) => (b.rows[0]!.api = "responses"),
    (b: Export) => {
      b.rows[0]!.variant = "b";
      b.rows[1]!.variant = "a";
    },
    (b: Export) => (b.run.started = run(1).run.started),
  ]) {
    const b = run(2);
    change(b);
    expect(() => verifySuite(run(1), b)).toThrow();
  }
});
