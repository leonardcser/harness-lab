import { expect, test } from "bun:test";
import { common, summarize } from "./summary";
import { AGENTS, CELLS, SUITE, cellOf, summaryOf } from "./suite";

test("a skipped route prevents a pass without hiding a finding", () => {
  const row = SUITE.rows[0]!;
  const skip = { ...row, result: "skip" as const };
  const partial = cellOf([{ ...row, result: "pass" }, skip]);
  expect(partial.tone).toBe("none");
  expect(partial.text).toBe("partial");
  const finding = cellOf([{ ...row, result: "fail" }, skip]);
  expect(finding.tone).toBe("fail");
  expect(finding.text).toStartWith("partial:");
});

test("a disagreement excludes the entire variant without hiding other routes", () => {
  const row = SUITE.rows[0]!;
  const cell = cellOf([
    { ...row, result: "fail" },
    { ...row, result: "unstable" },
  ]);
  expect(cell.tone).toBe("unstable");
  expect(cell.rows).toHaveLength(2);
  expect(common(["pass", cell.tone])).toBe(false);
  const summary = summarize([{ check: "c", tone: cell.tone }]);
  expect(summary.count.tested).toBe(0);
  expect(summary.problems.size).toBe(0);
});

test("coverage counts each graded check variant once across cases and routes", () => {
  const graded = new Set(
    SUITE.checks.filter((c) => c.level !== "info").map((c) => c.id),
  );
  for (const id of AGENTS) {
    const measured = SUITE.rows.filter(
      (r) =>
        r.harness === id &&
        graded.has(r.check) &&
        ["pass", "fail", "gap"].includes(r.result),
    );
    const skipped = new Set(
      SUITE.rows
        .filter((r) => r.harness === id && r.result === "skip")
        .map((r) => `${r.check}/${r.variant}`),
    );
    const unstable = new Set(
      SUITE.rows
        .filter((r) => r.harness === id && r.result === "unstable")
        .map((r) => `${r.check}/${r.variant}`),
    );
    const keys = new Set(
      measured
        .filter((r) => !unstable.has(`${r.check}/${r.variant}`))
        .filter(
          (r) => r.result !== "pass" || !skipped.has(`${r.check}/${r.variant}`),
        )
        .map((r) => `${r.check}/${r.variant}`),
    );
    expect(summaryOf(id, CELLS).count.tested).toBe(keys.size);
  }
});

test("common variants need evidence for every selected agent", () => {
  expect(common(["pass", "gap", "fail"])).toBe(true);
  expect(common(["label", "label"])).toBe(true);
  expect(common([])).toBe(false);
  for (const tone of ["unsupported", "none", "error"] as const)
    expect(common(["pass", tone])).toBe(false);
});

test("tested counts graded variants, problems count distinct checks", () => {
  const result = summarize(
    (
      ["fail", "gap", "pass", "unsupported", "label", "none", "error"] as const
    ).map((tone) => ({ check: "a", tone })),
  );
  expect(result.count).toEqual({
    tested: 3,
    fail: 1,
    gap: 1,
    pass: 1,
    unsupported: 1,
  });
  expect(result.problems.size).toBe(1);
});

test("expanded check counts account for every failing and gapped variant", () => {
  for (const id of AGENTS) {
    const { count, problems } = summaryOf(id, CELLS);
    for (const outcome of ["fail", "gap"] as const) {
      expect(
        problems.reduce((total, problem) => total + problem[outcome], 0),
      ).toBe(count[outcome]);
    }
    expect(new Set(problems.map((problem) => problem.check.id)).size).toBe(
      problems.length,
    );
  }
});
