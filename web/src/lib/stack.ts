// Bars split into parts, one bar per harness.

export interface Part {
  id: string;
  label: string;
  color: string;
}

export interface StackRow {
  id: string;
  pieces: { part: string; value: number; items?: string[] }[];
  details?: { label: string; value: string }[];
  /** Qualifies the displayed sum when it only covers part of the measure. */
  qualifier?: string;
}

/** The sort key for the sum of all parts. */
export const TOTAL = "total";

export const stackValue = (row: StackRow, part = TOTAL): number =>
  part === TOTAL
    ? row.pieces.reduce((n, p) => n + p.value, 0)
    : (row.pieces.find((p) => p.part === part)?.value ?? 0);

/** Rows by the value of `part`, smallest first, so that a chart and its
 * explanations keep the same order. */
export function sortStack<R extends StackRow>(rows: R[], part = TOTAL): R[] {
  return [...rows].sort((a, b) => stackValue(a, part) - stackValue(b, part));
}
