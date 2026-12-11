// The numbers of the table on the first page.
import { scaleLinear } from "d3-scale";
import { line } from "d3-shape";
import { starsOf } from "../lib/stars";
import { age, recentCommits, type Harness, type Snapshot } from "./model";

export interface SummaryRow {
  id: string;
  repo: string;
  /** The first seven characters of the tip commit. */
  tip: string;
  /** The path of the line of lines over time. */
  spark: string;
  /** One value per column of the table. */
  values: (number | undefined)[];
  /** The commit at the tip, in full. */
  sha: string;
}

const last = (h: Harness, key: Exclude<keyof Snapshot, "day">) =>
  h.daily.at(-1)?.[key] ?? 0;

/** Tracked lines over the harness's life, scaled to its own peak. */
function spark(h: Harness) {
  const s = h.daily;
  if (!s.length) return "";
  const start = Date.parse(s[0]!.day),
    end = Date.parse(s.at(-1)!.day) || start + 1;
  const x = scaleLinear([start, Math.max(end, start + 1)], [0, 72]);
  const y = scaleLinear([0, Math.max(...s.map((r) => r.total)) || 1], [18, 2]);
  return line<(typeof s)[number]>()
    .x((r) => x(Date.parse(r.day)))
    .y((r) => y(r.total))(s)!;
}

export const summaryRow = (h: Harness): SummaryRow => ({
  id: h.id,
  repo: h.repo,
  tip: h.tip.slice(0, 7),
  sha: h.tip,
  spark: spark(h),
  values: [
    starsOf(h.id),
    age(h),
    h.commits,
    recentCommits(h),
    last(h, "total"),
    last(h, "source"),
    last(h, "tests"),
    last(h, "tests") / (last(h, "source") || 1),
    last(h, "files"),
    last(h, "large"),
  ],
});
