// The time axis that harnesses share when compared on one chart: calendar
// dates, or days since each harness's first sample.
import { date, days } from "../lib/format";

/** The label of a point in the tooltip. */
export const pointLabel = (byAge: boolean) => (v: number) =>
  byAge ? days(v) : date(new Date(v));
