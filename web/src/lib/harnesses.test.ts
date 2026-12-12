import { expect, test } from "bun:test";
import { agentsOf, RUN } from "../bench/data";
import { harnesses } from "../codebase/data";
import { AGENTS } from "../suite/suite";
import { IDS } from "./harnesses";
import { sprite } from "./harness-marks";
import { GLANCE, GROUPS, featureScore } from "../harnesses";
import { REVIEWED_IDS } from "../harnesses/reviews";
import { requireHarnesses } from "../../scripts/harnesses";

test("every harness that a study shows is in the registry", () => {
  for (const id of [
    ...harnesses.map((h) => h.id),
    ...AGENTS,
    ...REVIEWED_IDS,
    ...agentsOf(RUN.manifest),
  ])
    expect(IDS).toContain(id);
});

test("incomplete reviews show known cells and get no score", () => {
  const features = GROUPS.flatMap(({ features }) => features);
  const levels = new Set(features.map(({ cells }) => cells.droid.level));
  expect(levels).toContain("unknown");
  expect(levels).toContain("yes");
  expect(GLANCE.find(({ id }) => id === "license")?.cells.droid.text).toBe(
    "Proprietary",
  );
  expect(featureScore("droid", GROUPS)).toBeUndefined();
});

test("unknown harness IDs report where to register them", () => {
  expect(() =>
    requireHarnesses(
      new Set(IDS),
      [IDS[0]!, "unknown-harness"],
      "Suite export",
    ),
  ).toThrow("Suite export: unknown harness IDs: unknown-harness");
});

test("the sprite holds one symbol per harness, with ids of its own", () => {
  const svg = sprite();
  for (const id of IDS)
    expect(svg).toContain(`<symbol id="logo-${id}" viewBox=`);
  const ids = [...svg.matchAll(/ id="([^"]*)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
  for (const [, ref] of svg.matchAll(/url\(#([^)]*)\)/g))
    expect(ids).toContain(ref);
});
