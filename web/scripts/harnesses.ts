import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { Review } from "../src/harnesses/features";

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-f]{6}$/i;
const https = (value: unknown): value is string =>
  typeof value === "string" &&
  URL.canParse(value) &&
  new URL(value).protocol === "https:";

export async function loadRegistry(dir: string) {
  const ids = (await readdir(dir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  if (!ids.length) throw new Error(`No harnesses in ${dir}`);
  const harnesses = [];
  const marks: Record<string, string> = {};
  for (const id of ids) {
    if (!ID.test(id)) throw new Error(`Invalid harness ID: ${id}`);
    const path = join(dir, id, "harness.toml");
    const {
      name,
      repo,
      light,
      dark,
      hue,
      tag_prefix: tagPrefix = "v",
      release_base: releaseBase,
    } = Bun.TOML.parse(await Bun.file(path).text()) as Record<string, unknown>;
    if (typeof tagPrefix !== "string")
      throw new Error(`${path}: tag_prefix must be a string`);
    if (
      releaseBase !== undefined &&
      releaseBase !== false &&
      !https(releaseBase)
    )
      throw new Error(`${path}: release_base must be an HTTPS URL or false`);
    if (typeof name !== "string" || !name.trim() || !https(repo))
      throw new Error(`${path}: expected a name and an HTTPS repository URL`);
    const custom = light !== undefined || dark !== undefined;
    if (
      custom &&
      (typeof light !== "string" ||
        typeof dark !== "string" ||
        !HEX.test(light) ||
        !HEX.test(dark) ||
        hue !== undefined)
    )
      throw new Error(`${path}: use both light and dark hex colors, or a hue`);
    if (
      hue !== undefined &&
      (typeof hue !== "number" || !(hue >= 0 && hue < 360))
    )
      throw new Error(`${path}: hue must be in [0, 360)`);
    const mark = (await Bun.file(join(dir, id, "mark.svg")).text()).trim();
    if (!/^<svg\b[^>]*\bviewBox="[^"]+"[^>]*>[\s\S]*<\/svg>$/.test(mark))
      throw new Error(`${id}/mark.svg: expected an SVG with a viewBox`);
    marks[id] = mark;
    const hash = [...id].reduce(
      (n, char) => Math.imul(n, 31) + char.charCodeAt(0),
      0,
    );
    const color = custom
      ? `light-dark(${light}, ${dark})`
      : `oklch(var(--study-color-lightness) 0.15 ${hue ?? (hash >>> 0) % 360})`;
    harnesses.push({ id, name, repo, color, tagPrefix, releaseBase });
  }
  return { ids: new Set(ids), harnesses, marks };
}

export function requireHarnesses(
  registry: ReadonlySet<string>,
  ids: Iterable<string>,
  source: string,
) {
  const unknown = [...new Set(ids)].filter((id) => !registry.has(id)).sort();
  if (unknown.length)
    throw new Error(
      `${source}: unknown harness IDs: ${unknown.join(", ")}. Register each one in harnesses/<id>/harness.toml with a mark.svg.`,
    );
}

export async function loadReviews(dir: string, registry: ReadonlySet<string>) {
  const files = (await readdir(dir))
    .filter((file) => file.endsWith(".ts"))
    .sort();
  if (!files.length) throw new Error(`No harness feature reviews in ${dir}`);
  requireHarnesses(
    registry,
    files.map((file) => file.slice(0, -3)),
    "Feature reviews",
  );
  const reviews: Record<string, Omit<Review, "cells">> = {};
  const profiles: Record<string, Review["cells"]> = {};
  for (const file of files) {
    const id = file.slice(0, -3);
    const { version, month, source, cells }: Review = (
      await import(join(dir, file))
    ).default;
    if (!version || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || !https(source))
      throw new Error(
        `${file}: expected a version, review month (YYYY-MM), and HTTPS source URL`,
      );
    reviews[id] = { version, month, source };
    profiles[id] = cells;
  }
  return { reviews, profiles };
}
