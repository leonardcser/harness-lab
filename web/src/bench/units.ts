// The formats of a chart's numbers by name, so that a chart that hydrates
// takes a name as a prop and not a function.
import { bytes, minutes, percent, seconds } from "../lib/format";

export const FORMATS = { bytes, minutes, percent, seconds };
export type FormatName = keyof typeof FORMATS;
