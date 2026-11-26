// Layout helpers shared by the charts.
import { scaleLinear, scaleLog, scaleUtc } from "d3-scale";
import { utcMonth } from "d3-time";

/** Label positions at least `gap` apart, each as near its target as it can be. */
export function spread(
  targets: number[],
  gap: number,
  min: number,
  max: number,
): number[] {
  const order = targets.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const ys = order.map((o) => o.y);
  for (let pass = 0; pass < 50; pass++) {
    let moved = false;
    for (let k = 1; k < ys.length; k++) {
      const overlap = gap - (ys[k]! - ys[k - 1]!);
      if (overlap > 0.01) {
        ys[k - 1]! -= overlap / 2;
        ys[k]! += overlap / 2;
        moved = true;
      }
    }
    for (let k = 0; k < ys.length; k++)
      ys[k] = Math.min(max, Math.max(min, ys[k]!));
    if (!moved) break;
  }
  const out = new Array<number>(targets.length);
  order.forEach((o, k) => (out[o.i] = ys[k]!));
  return out;
}

/** Conservative width for 11px axis labels, available before the font loads. */
export const labelWidth = (text: string): number => text.length * 7;

/** How an x axis maps its numbers: evenly, in powers of two, or as
 * milliseconds since the epoch. */
export type XKind = "linear" | "log" | "time";

/** A horizontal scale over numbers. */
export interface XScale {
  (v: number): number;
  invert(px: number): number;
  /** About `n` ticks; a time scale picks month starts that fit instead. */
  ticks(n: number): number[];
}

/** The room a month label needs on the axis, in pixels. */
const MONTH_GAP = 84;

/** Month starts, every 1, 2, 3, 6 or 12 months or more, so that each label fits. */
function months(domain: [number, number], range: [number, number]) {
  const perMonth =
    (range[1] - range[0]) /
    Math.max(1, (domain[1] - domain[0]) / (30.44 * 86_400_000));
  const step =
    [1, 2, 3, 6, 12].find((k) => k * perMonth >= MONTH_GAP) ??
    12 * Math.ceil(MONTH_GAP / (12 * perMonth));
  return utcMonth
    .every(step)!
    .range(new Date(domain[0]), new Date(domain[1] + 1))
    .map(Number);
}

export function xScale(
  kind: XKind,
  domain: [number, number],
  range: [number, number],
): XScale {
  if (kind === "time") {
    const s = scaleUtc(domain, range);
    return Object.assign((v: number) => s(v), {
      invert: (px: number) => +s.invert(px),
      ticks: () => months(domain, range),
    });
  }
  const s =
    kind === "log"
      ? scaleLog(domain, range).base(2)
      : scaleLinear(domain, range);
  return Object.assign((v: number) => s(v), {
    invert: (px: number) => s.invert(px),
    ticks: (n: number) => s.ticks(n),
  });
}

export interface Tick {
  v: number;
  text: string;
  anchor: "start" | "middle" | "end";
}

/** The candidates whose labels fit without overlap, each anchored to stay
 * within `[0, width]`. */
export function fitTicks(
  candidates: number[],
  x: (v: number) => number,
  format: (v: number) => string,
  width: number,
): Tick[] {
  const kept: Tick[] = [];
  let end = -Infinity;
  for (const v of candidates) {
    const text = format(v),
      w = labelWidth(text),
      at = x(v);
    const anchor =
      at - w / 2 < 0 ? "start" : at + w / 2 > width ? "end" : "middle";
    const left =
      anchor === "start" ? at : anchor === "end" ? at - w : at - w / 2;
    if (left < end + 12) continue;
    kept.push({ v, text, anchor });
    end = left + w;
  }
  return kept;
}

/** Length along a bar track for a fraction of the scale. The last `room` stays
 * free for the value label. */
export const span = (fraction: number, room = "4.5rem"): string =>
  `calc((100% - ${room}) * ${fraction})`;
