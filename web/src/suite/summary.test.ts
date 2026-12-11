import { expect, test } from "bun:test";
import { AGENTS, CELLS, summaryOf } from "./suite";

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
