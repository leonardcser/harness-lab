import { harnessOf } from "./harnesses";

export const repoOf = (id: string): string => harnessOf(id)!.repo;

export const tagOf = (id: string, version: string): string =>
  `${harnessOf(id)?.tagPrefix ?? "v"}${version}`;

/** Link an exact release, or the commit of a build between releases. */
export function releaseUrl(
  id: string,
  version: string,
  repo = repoOf(id),
  prefix?: string,
): string | undefined {
  const base = harnessOf(id)?.releaseBase;
  if (base === false) return undefined;
  if (base) return `${base}${version}`;
  const commit = version.match(/-([0-9a-f]{7,})$/)?.[1];
  if (commit) return `${repo}/commit/${commit}`;
  // Suite exports use "v" as the default when no prefix is specified.
  const tag =
    prefix === undefined || prefix === "v"
      ? tagOf(id, version)
      : prefix + version;
  return `${repo}/releases/tag/${tag}`;
}
