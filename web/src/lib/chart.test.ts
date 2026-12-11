import { expect, test } from "bun:test";
import { spread } from "./chart";

test("crowded labels keep their order and minimum spacing at both edges", () => {
  expect(spread([95, 2, 99, 0], 20, 10, 90)).toEqual([70, 30, 90, 10]);
  expect(spread([90, 90, 90, 90], 20, 10, 90)).toEqual([30, 50, 70, 90]);
  expect(spread([10, 10, 10, 10], 20, 10, 90)).toEqual([10, 30, 50, 70]);
});

test("right-hand labels are unavailable if the minimum spacing cannot fit", () => {
  expect(spread([2, 4, 6, 8], 20, 10, 65)).toEqual([]);
});
