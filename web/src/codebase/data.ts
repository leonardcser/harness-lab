// Read the compact columns once, for the page build and the growth chart.
import overview from "../data/codebase/overview.json";
import { activityPeriod, type Harness } from "./model";

export const harnesses: Harness[] = overview.map(
  ({ daily, weekly, ...meta }) => ({
    ...meta,
    daily: daily.day.map((day, i) => ({
      day,
      total: daily.total[i]!,
      source: daily.source[i]!,
      tests: daily.tests[i]!,
      comments: daily.comments[i]!,
    })),
    weekly: weekly.day.map((day, i) => ({
      day,
      commits: weekly.commits[i]!,
      added: weekly.added[i]!,
      deleted: weekly.deleted[i]!,
    })),
  }),
);

export const period = activityPeriod(
  harnesses
    .map((h) => h.date)
    .sort()
    .at(-1)!,
);
