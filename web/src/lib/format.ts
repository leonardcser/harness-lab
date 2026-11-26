import { utcFormat } from "d3-time-format";

const whole = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const round = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumSignificantDigits: 2,
});
const tenth = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

export const count = (n: number) => whole.format(n);
export const compact = (n: number) => short.format(n);
export const decimal = (n: number) => tenth.format(n);
export const share = (n: number) => `${tenth.format(n * 100)}%`;
export const date = utcFormat("%Y-%m-%d");
export const month = utcFormat("%b %Y");
export const days = (n: number) => `${whole.format(n)}d`;
/** The lower bound of a power-of-two bucket. */
export const bucket = (k: number) =>
  k < 0 ? "0" : 2 ** k < 1000 ? whole.format(2 ** k) : round.format(2 ** k);
export const bucketRange = (k: number) =>
  k < 0 ? "0" : `${whole.format(2 ** k)}–${whole.format(2 ** (k + 1) - 1)}`;
export const hour = (h: number) => `${String(h).padStart(2, "0")}:00`;

const UNITS = ["B", "KiB", "MiB", "GiB"];

export function bytes(value: number): string {
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  return `${value.toFixed(digits)} ${UNITS[unit]}`;
}

export function seconds(value: number): string {
  if (value === 0) return "0 s";
  if (value < 1) return `${(value * 1000).toFixed(value < 0.01 ? 1 : 0)} ms`;
  return `${value.toFixed(value < 10 ? 2 : value < 100 ? 1 : 0)} s`;
}

/** A value that is already a percentage. */
export function percent(value: number): string {
  return `${value.toFixed(value < 10 ? 1 : 0)}%`;
}

export function minutes(value: number): string {
  return value < 60 ? `${value} s` : `${value / 60} min`;
}
