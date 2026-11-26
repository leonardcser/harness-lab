import { expect, test } from "bun:test";
import { details, harnesses } from "./data";
import { DAY, distribution, fold, hourly, smooth } from "./model";

test("smoothing takes a trailing mean in time and keeps the raw value", () => {
  const input = [
    { x: 0, y: 4 },
    { x: DAY, y: null },
    { x: 2 * DAY, y: 8 },
    { x: 6 * DAY, y: 10 },
  ];
  expect(smooth(input, 0, false)).toEqual(input);
  expect(smooth(input, 4, false)).toEqual([
    { x: 0, y: 4, raw: 4 },
    { x: DAY, y: null, raw: null },
    { x: 2 * DAY, y: 6, raw: 8 },
    { x: 6 * DAY, y: 10, raw: 10 },
  ]);
  expect(
    smooth(
      [
        { x: 0, y: 2 },
        { x: 7, y: 4 },
      ],
      14,
      true,
    ).map((p) => p.y),
  ).toEqual([2, 3]);
});

test("distribution gives the share in each power-of-two bucket, with zero apart", () => {
  // One zero, one 1, and two values from 4 to 7.
  const { points } = distribution("a", [1, 1, 0, 2]);
  expect(points).toEqual([
    { x: -1, y: 0.25 },
    { x: 0, y: 0.25 },
    { x: 1, y: 0 },
    { x: 2, y: 0.5 },
  ]);
});

test("fold sums the labels it does not keep", () => {
  const rows = [
    { label: "a", value: 1 },
    { label: "b", value: 2 },
    { label: "c", value: 3 },
  ];
  expect(fold(rows, (l) => l === "a")).toEqual([
    { label: "Other", value: 5 },
    { label: "a", value: 1 },
  ]);
});

test("hourly sums the weekdays of each hour", () => {
  const hours = Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, h) => (h === 9 ? day : 0)),
  );
  expect(hourly("a", hours).points[9]).toEqual({ x: 9, y: 1 });
});

test("every harness has its details", async () => {
  expect(Object.keys(await details()).sort()).toEqual(
    harnesses.map((h) => h.id),
  );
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
