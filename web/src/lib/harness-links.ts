import { harnessOf } from "./harnesses";

export const repoOf = (id: string): string => harnessOf(id)!.repo;

export const tagOf = (id: string, version: string): string =>
  `${id === "codex" ? "rust-v" : "v"}${version}`;

/** Link an exact release, or the commit of a build between releases. */
export const releaseUrl = (id: string, version: string): string => {
  const repo = repoOf(id);
  const commit = version.match(/-([0-9a-f]{7})$/)?.[1];
  return commit
    ? `${repo}/commit/${commit}`
    : `${repo}/releases/tag/${tagOf(id, version)}`;
};
