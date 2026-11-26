// The shapes of the codebase data, and the pure functions that turn it into
// what the charts draw. Islands import this module; it holds no data.
import type { StackRow } from "../lib/stack";

/** One day of a table. */
export type Row<K extends string> = { day: string } & Record<K, number>;

export type Snapshot = Row<
  "total" | "source" | "tests" | "comments" | "files" | "large"
>;
export type Week = Row<"commits" | "added" | "deleted">;

export interface Meta {
  id: string;
  name: string;
  repo: string;
  branch: string;
  /** The commit at the end of the history. */
  tip: string;
  /** The UTC day of the tip. */
  date: string;
  commits: number;
}
/** What every page of the study needs. */
export interface Harness extends Meta {
  /** The state of the tree at the end of each day with commits. */
  daily: Snapshot[];
  /** Commits by author week (Mondays). Weeks without commits are absent. */
  weekly: Week[];
}
/** What the pages past the first need. */
export interface Details {
  /** Lines per language at the end of each week. */
  languages: { day: string[]; lines: Record<string, number[]> };
  /** Lines per category at the tip. */
  categories: Record<string, number>;
  /** Commits per conventional commit type. */
  types: Record<string, number>;
  /** Commits by lines of code changed, and files by lines, per power-of-two bucket:
   * index 0 holds zero, index k the values from 2^(k-1) to 2^k - 1. */
  sizes: { commits: number[]; files: number[] };
  /** Commits by [weekday from Sunday][hour], in the author's time zone. */
  hours: number[][];
  /** The code at the tip, by folder. */
  tree: TreeNode[];
  /** Lines of code added and deleted per file, largest first. */
  churn: [string, number][];
  /** Lines by age of their last change, at the last commit before each month
   * start and at the tip. */
  ages: { sha: string; day: string; ages: Record<string, number> }[];
}
export type Full = Harness & Details;

/** A folder of the code tree, or a leaf: a file, or a folder kept closed, with
 * its lines of code, its largest language and its files. */
export type TreeNode = [string, TreeNode[]] | [string, number, string, number];
export const isFolder = (n: TreeNode): n is [string, TreeNode[]] =>
  Array.isArray(n[1]);

/** The languages of the leaves of a tree. */
export const treeLanguages = (nodes: TreeNode[]): Amount[] =>
  nodes.flatMap((n) =>
    isFolder(n) ? treeLanguages(n[1]) : [{ label: n[2], value: n[1] }],
  );

export interface Amount {
  label: string;
  value: number;
}
export interface Dated extends Amount {
  day: string;
}
/** A point of a line. `raw` is the value before smoothing. */
export interface Point {
  x: number;
  y: number | null;
  raw?: number | null;
}
/** A line for one harness. */
export interface Series {
  id: string;
  points: Point[];
}

export const DAY = 86_400_000;

/** A bar of a harness, split into amounts. */
export const stackRow = (id: string, parts: Amount[]): StackRow => ({
  id,
  pieces: parts.map((p) => ({ part: p.label, value: p.value })),
});

export const amounts = (values: Record<string, number>): Amount[] =>
  Object.entries(values).map(([label, value]) => ({ label, value }));
export const ranked = (pairs: [string, number][]): Amount[] =>
  pairs.map(([label, value]) => ({ label, value }));

/** Lines per language, one row per language and week. */
export const languageRows = ({ day, lines }: Details["languages"]): Dated[] =>
  Object.entries(lines).flatMap(([label, values]) =>
    values.map((value, i) => ({ day: day[i]!, label, value })),
  );

/** Lines per language at the tip. */
export const tipLanguages = ({ lines }: Details["languages"]): Amount[] =>
  Object.entries(lines).map(([label, values]) => ({
    label,
    value: values.at(-1) ?? 0,
  }));

/** A line in plain columns, with calendar time on the x axis in milliseconds
 * since the epoch. `origin` is the time that age counts from. */
export interface Track {
  id: string;
  origin: number;
  x: number[];
  y: (number | null)[];
}

/** A track on the time axis that harnesses share: calendar time, or days
 * since the track's origin when aligned by age. */
export function toSeries(t: Track, byAge: boolean): Series {
  return {
    id: t.id,
    points: t.x.map((x, i) => ({
      x: byAge ? (x - t.origin) / DAY : x,
      y: t.y[i]!,
    })),
  };
}

const firstDay = (h: Harness) =>
  h.daily.length ? Date.parse(h.daily[0]!.day) : 0;

export function snapshotTrack(
  h: Harness,
  value: (s: Snapshot) => number | null,
): Track {
  return {
    id: h.id,
    origin: firstDay(h),
    x: h.daily.map((r) => Date.parse(r.day)),
    y: h.daily.map(value),
  };
}

/** Weekly totals, with weeks without commits as zero. */
export function weeklyTrack(h: Harness, value: (w: Week) => number): Track {
  const rows = h.weekly;
  if (!rows.length) return { id: h.id, origin: 0, x: [], y: [] };
  const start = Date.parse(rows[0]!.day);
  const weeks = new Map(rows.map((r) => [Date.parse(r.day), value(r)]));
  const count = (Date.parse(rows.at(-1)!.day) - start) / (7 * DAY) + 1;
  const x = Array.from({ length: count }, (_, i) => start + i * 7 * DAY);
  return { id: h.id, origin: start, x, y: x.map((t) => weeks.get(t) ?? 0) };
}

/** Trailing mean over a window of `days`. Each point keeps its raw value. */
export function smooth(points: Point[], days: number, byAge: boolean): Point[] {
  if (!days) return points;
  const span = byAge ? days : days * DAY;
  let tail = 0,
    sum = 0,
    count = 0;
  return points.map((point, i) => {
    while (tail < i && points[tail]!.x <= point.x - span) {
      const { y } = points[tail++]!;
      if (y !== null && Number.isFinite(y)) {
        sum -= y;
        count--;
      }
    }
    if (point.y === null || !Number.isFinite(point.y))
      return { ...point, raw: point.y };
    sum += point.y;
    count++;
    return { ...point, raw: point.y, y: sum / count };
  });
}

/** Keep `keep` labels, folding the rest into `other`, largest first. */
export function fold(
  rows: Amount[],
  keep: (label: string) => boolean,
  other = "Other",
): Amount[] {
  const sums = new Map<string, number>();
  for (const r of rows) {
    const label = keep(r.label) ? r.label : other;
    sums.set(label, (sums.get(label) ?? 0) + r.value);
  }
  return [...sums]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

/** Share of the total in each power-of-two bucket of `sizes`. The x of a
 * bucket is the log2 of its lower bound, and -1 for zero. */
export function distribution(id: string, sizes: number[]): Series {
  const all = sizes.reduce((s, n) => s + n, 0) || 1;
  const first = Math.max(
    0,
    sizes.findIndex((n) => n > 0),
  );
  return {
    id,
    points: sizes
      .slice(first)
      .map((n, i) => ({ x: first + i - 1, y: n / all })),
  };
}

/** Share of commits in each author-local hour. */
export function hourly(id: string, hours: number[][]): Series {
  const all = hours.flat().reduce((s, n) => s + n, 0) || 1;
  return {
    id,
    points: Array.from({ length: 24 }, (_, x) => ({
      x,
      y: hours.reduce((s, day) => s + day[x]!, 0) / all,
    })),
  };
}

/** The age bands of lines at least 90 days old. */
const OLD = ["90–364d", "365d+"];

/** The share of surviving lines last changed 90 days or more before each sample. */
export function oldTrack(h: Full): Track {
  return {
    id: h.id,
    origin: firstDay(h),
    x: h.ages.map(({ day }) => Date.parse(day)),
    y: h.ages.map(({ ages }) => {
      const all = Object.values(ages).reduce((s, n) => s + n, 0);
      const old = OLD.reduce((s, k) => s + (ages[k] ?? 0), 0);
      return all ? old / all : null;
    }),
  };
}

/** Days since the harness's first commit, at its tip. */
export function age(h: Harness): number {
  const first = Math.min(
    ...[h.daily[0]?.day, h.weekly[0]?.day]
      .filter((d): d is string => !!d)
      .map(Date.parse),
  );
  return Math.round((Date.parse(h.date) - first) / DAY);
}

/** Mean commits per week over the last `n` weeks. */
export function recentCommits(h: Harness, n = 12): number {
  const y = weeklyTrack(h, (w) => w.commits).y.slice(-n);
  return y.reduce<number>((s, v) => s + (v ?? 0), 0) / (y.length || 1);
}
