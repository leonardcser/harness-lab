import { expect, test } from "bun:test";
import { HARNESSES_META, HOME, META } from "./meta";
import { HARNESSES_PATH, href, STUDIES } from "./route";

test("links lead to the static path of each page", () => {
  expect(href(null)).toBe("/harness-lab/");
  expect(HARNESSES_PATH).toBe("/harness-lab/harnesses/");
  expect(href("bench")).toBe("/harness-lab/resources/");
  expect(href("codebase", "methodology")).toBe(
    "/harness-lab/codebase/methodology/",
  );
});

test("view settings go in the query and an element in the fragment", () => {
  expect(href("suite", "", { sort: "name", at: "a/b" })).toBe(
    "/harness-lab/suite/?sort=name#a%2Fb",
  );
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
