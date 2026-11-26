import { expect, test } from "bun:test";
import { agentsOf, RUN } from "../bench/data";
import { harnesses } from "../codebase/data";
import { AGENTS } from "../suite/suite";
import { HARNESSES, IDS, sprite } from "./harnesses";

test("every harness has a mark and a color in both themes", async () => {
  const css = await Bun.file(new URL("../app.css", import.meta.url)).text();
  for (const { id, logo } of HARNESSES) {
    expect(logo).toStartWith("<svg");
    expect(css.split(`--h-${id}:`).length - 1).toBe(2);
  }
});

test("every harness that a study shows is in the registry", () => {
  for (const id of [
    ...harnesses.map((h) => h.id),
    ...AGENTS,
    ...agentsOf(RUN.manifest),
  ])
    expect(IDS).toContain(id);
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
