// The shapes of the codebase data, and the pure functions that turn it into
// what the charts draw. Islands import this module; it holds no data.
import { sortStack, type Part, type StackRow } from "../lib/stack";
import { languageColors } from "./language-colors";

type Snapshot = {
  day: string;
  total: number;
  source: number;
  tests: number;
  comments: number;
};
type Week = { day: string; commits: number; added: number; deleted: number };

export interface Harness {
  id: string;
  repo: string;
  tip: string;
  /** The UTC day of the tip. */
  date: string;
  /** The state of the tree at the end of each day with commits. */
  daily: Snapshot[];
  /** Commits by author week (Mondays). Weeks without commits are absent. */
  weekly: Week[];
  languages: { name: string; lines: number }[];
}

export const DAY = 86_400_000;

export interface Chart {
  label: string;
  note: string;
  rows: StackRow[];
  parts: Part[];
  share?: boolean;
  decimal?: boolean;
}

const row = (id: string, values: Record<string, number>): StackRow => ({
  id,
  pieces: Object.entries(values).map(([part, value]) => ({ part, value })),
});

export function size(harnesses: Harness[]): Chart[] {
  const parts = [
    { id: "source", label: "Source", color: "var(--c1)" },
    { id: "tests", label: "Tests", color: "var(--c5)" },
  ];
  const rows = sortStack(
    harnesses.map((h) => {
      const { source, tests } = h.daily.at(-1)!;
      return row(h.id, { source, tests });
    }),
  ).reverse();
  return [
    {
      label: "Lines",
      note: "Source and test code, excluding comments, documentation and generated files.",
      parts,
      rows,
    },
    {
      label: "Share",
      note: "Each bar is 100% of the code. Counts are total lines. Test share does not measure coverage.",
      parts,
      rows,
      share: true,
    },
  ];
}

export function languages(harnesses: Harness[]): Chart {
  const totals = new Map<string, number>();
  for (const h of harnesses)
    for (const { name, lines: n } of h.languages)
      totals.set(name, (totals.get(name) ?? 0) + n);
  const top = [...totals.keys()]
    .filter((name) => languageColors[name])
    .sort((a, b) => totals.get(b)! - totals.get(a)!)
    .slice(0, 8);
  const rows = harnesses.map((h) => {
    const values: Record<string, number> = {};
    for (const { name, lines: n } of h.languages) {
      const group = top.includes(name) ? name : "Other";
      values[group] = (values[group] ?? 0) + n;
    }
    return row(h.id, values);
  });
  return {
    label: "Languages",
    note: "Shares include comments in code files. Counts are totals across languages.",
    share: true,
    rows: sortStack(rows).reverse(),
    parts: [...top, "Other"].map((id) => ({
      id,
      label: id,
      color: languageColors[id] ?? "var(--other)",
    })),
  };
}

const WEEKS = 12;
type Period = { start: string; last: string };

/** Last complete weeks before the week containing the newest tip. */
export function activityPeriod(date: string): Period {
  const offset = (new Date(date).getUTCDay() + 6) % 7;
  const monday = Date.parse(date) - offset * DAY;
  const before = (days: number) =>
    new Date(monday - days * DAY).toISOString().slice(0, 10);
  return { start: before(WEEKS * 7), last: before(1) };
}

export function recentActivity(
  h: Pick<Harness, "daily" | "weekly" | "date">,
  { start, last }: Period,
) {
  if (!h.daily.length || h.daily[0]!.day > start || h.date < last) return null;
  let commits = 0,
    added = 0,
    deleted = 0;
  for (const w of h.weekly) {
    if (w.day < start || w.day > last) continue;
    commits += w.commits;
    added += w.added;
    deleted += w.deleted;
  }
  return {
    commits: commits / WEEKS,
    added: added / WEEKS,
    deleted: deleted / WEEKS,
  };
}

export function activity(harnesses: Harness[], period: Period): Chart[] {
  const lines: StackRow[] = [],
    commits: StackRow[] = [];
  for (const h of harnesses) {
    const avg = recentActivity(h, period);
    if (!avg) continue;
    lines.push(row(h.id, { added: avg.added, deleted: avg.deleted }));
    commits.push(row(h.id, { commits: avg.commits }));
  }
  return [
    {
      label: "Lines changed",
      note: "Additions plus deletions, not net growth. An edited line can count twice.",
      rows: sortStack(lines).reverse(),
      parts: [
        { id: "added", label: "Added", color: "var(--c5)" },
        { id: "deleted", label: "Deleted", color: "var(--c4)" },
      ],
    },
    {
      label: "Commits",
      note: "First-parent commits, counting each merge once. Weeks with no commits count as zero.",
      rows: sortStack(commits).reverse(),
      parts: [{ id: "commits", label: "Commits", color: "var(--bar)" }],
      decimal: true,
    },
  ];
}
