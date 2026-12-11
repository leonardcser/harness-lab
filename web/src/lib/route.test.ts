import { expect, test } from "bun:test";
import { readView, viewParams } from "../codebase/view";
import { HARNESSES_META, HOME, META } from "./meta";
import { HARNESSES_PATH, href, STUDIES } from "./route";

test("links lead to the static path of each page", () => {
  expect(href(null)).toBe("/harness-lab/");
  expect(HARNESSES_PATH).toBe("/harness-lab/harnesses/");
  expect(href("bench")).toBe("/harness-lab/resources/");
  expect(href("codebase", "activity")).toBe("/harness-lab/codebase/activity/");
});

test("view settings go in the query and an element in the fragment", () => {
  expect(href("codebase", "activity", { t: "age", s: "14", at: "a/b" })).toBe(
    "/harness-lab/codebase/activity/?t=age&s=14#a%2Fb",
  );
});

test("the codebase view reads its params and leaves out its defaults", () => {
  expect(readView({ t: "age", s: "14" })).toEqual({ byAge: true, smooth: 14 });
  expect(readView({ t: "bad", s: "7" })).toEqual({ byAge: false, smooth: 30 });
  expect(viewParams({ byAge: false, smooth: 30 })).toEqual({
    t: undefined,
    s: undefined,
  });
});

test("every page has its own title and description", () => {
  const all = [
    HOME,
    HARNESSES_META,
    ...STUDIES.flatMap((s) => s.pages.map(([p]) => META[s.id][p])),
  ];
  for (const meta of all) {
    expect(meta?.title).toBeTruthy();
    expect(meta!.description.length).toBeLessThanOrEqual(160);
  }
  expect(new Set(all.map((m) => m!.title)).size).toBe(all.length);
});
