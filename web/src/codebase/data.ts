// The data of each harness, from data/<id>.json through scripts/data.ts. Only
// the build reads it: pages pass islands what they draw as props.
import overview from "../data/codebase/overview.json";
import type { Details, Harness, Meta, Row, Snapshot, Week } from "./model";

/** Columns of equal length, one value per day. */
type Table<K extends string> = { day: string[] } & Record<K, number[]>;

function rows<K extends string>(table: Table<K>): Row<K>[] {
  const keys = Object.keys(table) as (K | "day")[];
  return table.day.map(
    (_, i) => Object.fromEntries(keys.map((k) => [k, table[k][i]])) as Row<K>,
  );
}

export const harnesses: Harness[] = (
  overview as unknown as (Meta & {
    daily: Table<string>;
    weekly: Table<string>;
  })[]
).map((h) => ({
  ...h,
  daily: rows(h.daily) as Snapshot[],
  weekly: rows(h.weekly) as Week[],
}));

/** The details of every harness. */
export const details = () =>
  import("../data/codebase/details.json").then(
    (m) => m.default as unknown as Record<string, Details>,
  );
