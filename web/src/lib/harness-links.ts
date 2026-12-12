import { harnessOf } from "./harnesses";

export const repoOf = (id: string): string => harnessOf(id)!.repo;

// Some repositories tag the CLI separately from their other packages.
const prefixes: Record<string, string> = {
  "antigravity-cli": "",
  cline: "cli-v",
  codex: "rust-v",
  deepagents: "deepagents-code==",
  "deepseek-harness": "dsh-v",
  "kimi-code": "@moonshot-ai/kimi-code@",
};

export const tagOf = (id: string, version: string): string =>
  `${prefixes[id] ?? "v"}${version}`;

/** Link an exact release, or the commit of a build between releases. */
export function releaseUrl(
  id: string,
  version: string,
  repo = repoOf(id),
  prefix?: string,
): string | undefined {
  const commit = version.match(/-([0-9a-f]{7,})$/)?.[1];
  if (commit) return `${repo}/commit/${commit}`;
  // Factory distributes the CLI without matching repository tags.
  if (id === "droid") return undefined;
  // Suite exports use "v" as the default when no prefix is specified.
  const tag =
    prefix === undefined || prefix === "v"
      ? tagOf(id, version)
      : prefix + version;
  return `${repo}/releases/tag/${tag}`;
}
