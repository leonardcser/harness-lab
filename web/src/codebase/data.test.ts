import { expect, test } from "bun:test";
import { harnesses } from "./data";
import { activityPeriod, languages, recentActivity } from "./model";
import { stackValue } from "../lib/stack";

test("recent activity includes quiet weeks but not the current week or short histories", () => {
  const period = activityPeriod("2026-11-29");
  expect(period).toEqual({ start: "2026-08-31", last: "2026-11-22" });
  const sample = {
    ...harnesses[0]!,
    date: "2026-11-29",
    daily: [{ ...harnesses[0]!.daily[0]!, day: period.start }],
    weekly: ["2026-08-24", period.start, "2026-11-16", "2026-11-23"].map(
      (day) => ({ day, commits: 6, added: 12, deleted: 18 }),
    ),
  };
  expect(recentActivity(sample, period)).toEqual({
    commits: 1,
    added: 2,
    deleted: 3,
  });
  expect(recentActivity({ ...sample, date: "2026-11-10" }, period)).toBeNull();
  expect(
    recentActivity(
      { ...sample, daily: [{ ...sample.daily[0]!, day: "2026-10-10" }] },
      period,
    ),
  ).toBeNull();
});

test("language totals cover source, tests and comments", () => {
  const chart = languages(harnesses);
  for (const h of harnesses) {
    const tip = h.daily.at(-1)!;
    expect(stackValue(chart.rows.find((r) => r.id === h.id)!)).toBe(
      tip.source + tip.tests + tip.comments,
    );
  }
});

test("the site reads the format that the collector writes", async () => {
  const format = async (path: string) =>
    /^(?:const )?FORMAT = (\d+);?$/m.exec(
      await Bun.file(new URL(path, import.meta.url)).text(),
    )?.[1];
  expect(await format("../../scripts/data.ts")).toBeDefined();
  expect(await format("../../scripts/data.ts")).toBe(
    await format("../../../codebase/data.py"),
  );
});
