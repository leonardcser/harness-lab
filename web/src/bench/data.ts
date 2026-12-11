// The files the benchmark writes, as the data step copies them. The site
// bundles them, so they are there on the first frame.
import type { Point, Series } from "../charts/Lines.svelte";
import manifest from "../data/bench/manifest.json";
import partial from "../data/bench/partial.json";
import profile from "../data/bench/profile.json";
import run from "../data/bench/run.json";
import summary from "../data/bench/summary.json";
import { SITE_PATH } from "../lib/site";

/** The ID of the run, the name of its folder in results/. */
export const RUN_ID: string = run.id;
/** The day the run started, as YYYY-MM-DD. */
export const RUN_DATE: string = run.date;

/** The frozen page of this run, which never changes. */
export const PERMALINK = `${SITE_PATH}bench/runs/${RUN_ID}/`;

/** The clock of the benchmark VM's reserved cores, in GHz, which the host
 * hook in bench/proxmox sets. */
export const CLOCK_GHZ = 4.7;

export type Stat = { n: number; median: number; min: number; max: number };

export type Group = {
  agent: string;
  question: string;
  frontend: string;
  rate: number;
  turns: number;
  metrics: Record<string, Stat>;
};

export type Summary = {
  planned: number;
  groups: Group[];
  /** The fixed job before every case, if the run has one, with its 95th
   * percentile: one slow case sets the range. */
  canary?: (Stat & { p95?: number }) | null;
};

export type Image = {
  version: string;
  measured_version: string;
  install_bytes: number;
};

export type Manifest = {
  config: {
    versions: Record<string, string>;
    images: { agents: Record<string, Image> };
    seed: number;
  };
  machine: { cpu: string; kernel: string; podman: string };
  /** When the run started. */
  started_utc: string;
  /** The commit of the code that measured the run, if the run recorded it. */
  commit?: string;
};

export type Kind = "shell" | "read" | "search" | "edit" | "write";

/** Size quantiles at `Profile["points"]`. */
export type Quantiles = number[];

export type Profile = {
  source: { turns: number; steps: number };
  points: number[];
  turn: { calls: Quantiles };
  tools: Record<
    Kind,
    { share: number; arguments_bytes: Quantiles; result_bytes: Quantiles }
  >;
};

export const KINDS: Kind[] = ["shell", "read", "search", "edit", "write"];
export const kindColor = (kind: Kind): string => `var(--kind-${kind})`;

export type Run = {
  manifest: Manifest;
  summary: Summary;
};

export type Row = { id: string; stat: Stat };

export const RUN: Run = {
  manifest: manifest as unknown as Manifest,
  summary: summary as unknown as Summary,
};
export const PROFILE = profile as unknown as Profile;
export const PARTIAL = partial as unknown as (Run & { id: string }) | null;

/** The live comparison adds Partial harnesses without replacing Full results. */
export const COMPARISON: Run = PARTIAL
  ? {
      manifest: {
        ...RUN.manifest,
        config: {
          ...RUN.manifest.config,
          versions: {
            ...PARTIAL.manifest.config.versions,
            ...RUN.manifest.config.versions,
          },
          images: {
            agents: {
              ...PARTIAL.manifest.config.images.agents,
              ...RUN.manifest.config.images.agents,
            },
          },
        },
      },
      summary: {
        ...RUN.summary,
        planned: RUN.summary.planned + PARTIAL.summary.planned,
        groups: [
          ...RUN.summary.groups,
          ...PARTIAL.summary.groups.filter(
            ({ agent }) => !Object.hasOwn(RUN.manifest.config.versions, agent),
          ),
        ],
      },
    }
  : RUN;

export function agentsOf(manifest: Manifest): string[] {
  return Object.keys(manifest.config.versions).sort();
}

/** The version the agent reports, such as a local build's commit. */
export function versionOf(manifest: Manifest, agent: string): string {
  const image = manifest.config.images.agents[agent];
  const reported = image?.measured_version.match(/\d+\.\d+\.\d+(?:-[\w.]+)*/);
  // A build between releases ends in its commit, shortened as git does.
  const version = reported?.[0].replace(/-([0-9a-f]{7})[0-9a-f]+$/, "-$1");
  return version ?? manifest.config.versions[agent] ?? "";
}

/** The streaming rate of the coding task, in tokens per second: the rate of
 * its headless runs, which also picks the TUI runs that the site shows. */
export const taskRate = (summary: Summary): number =>
  summary.groups.find((g) => g.question === "task" && g.frontend === "headless")
    ?.rate ?? 0;

/** The group of each agent for one question and setting. If there are several
 * session lengths, it takes the longest. */
export function pick(
  summary: Summary,
  question: string,
  frontend: string,
  rate: number,
): Map<string, Group> {
  const picked = new Map<string, Group>();
  for (const group of summary.groups) {
    if (
      group.question !== question ||
      group.frontend !== frontend ||
      group.rate !== rate
    )
      continue;
    const current = picked.get(group.agent);
    if (!current || group.turns > current.turns) picked.set(group.agent, group);
  }
  return picked;
}

/** Partial records the first request during the cold memory case. */
export function firstRequests(summary: Summary): Map<string, Group> {
  return new Map([
    ...pick(summary, "start-memory", "headless", 0),
    ...pick(summary, "task", "headless", taskRate(summary)),
  ]);
}

export function rows(groups: Map<string, Group>, metric: string): Row[] {
  return [...groups]
    .flatMap(([id, group]) => {
      const stat = group.metrics[metric];
      return stat ? [{ id, stat }] : [];
    })
    .sort((a, b) => a.stat.median - b.stat.median);
}

/** Points from metrics named `prefix` and a number. For an interval
 * (`prefix` A_B), the point is at the end of the interval. */
export function series(groups: Map<string, Group>, prefix: string): Series[] {
  const pattern = new RegExp(`^${prefix}(?:\\d+_)?(\\d+)$`);
  return sortSeries(
    [...groups].map(([id, group]) => ({
      id,
      points: Object.entries(group.metrics)
        .flatMap(([name, stat]) => {
          const match = name.match(pattern);
          return match ? [point(Number(match[1]), stat)] : [];
        })
        .sort((a, b) => a.x - b.x),
    })),
  );
}

/** The point of a line at `x`: the median, in the band of the range. */
export const point = (x: number, stat: Stat): Point => ({
  x,
  y: stat.median,
  lo: stat.min,
  hi: stat.max,
});

/** Line labels run from highest to lowest at the last point. */
export function sortSeries(series: Series[]): Series[] {
  return series
    .filter((s) => s.points.length)
    .sort((a, b) => b.points.at(-1)!.y! - a.points.at(-1)!.y!);
}

/** The sorted numbers N of the metrics named `prefix` N in any group. */
export function marks(groups: Iterable<Group>, prefix: string): number[] {
  const pattern = new RegExp(`^${prefix}(\\d+)$`);
  const found = new Set<number>();
  for (const group of groups)
    for (const name of Object.keys(group.metrics)) {
      const match = name.match(pattern);
      if (match) found.add(Number(match[1]));
    }
  return [...found].sort((a, b) => a - b);
}

export const single = (value: number): Stat => ({
  n: 1,
  median: value,
  min: value,
  max: value,
});
