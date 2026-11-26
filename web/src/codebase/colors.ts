// Colors by role. Each one is a CSS variable, so it follows the theme.
import type { Part } from "../lib/stack";
import type { Full } from "./model";
import { languageColors } from "./language-colors";

/** The most languages with a color of their own. */
const LANGUAGES = 10;
/** The fewest lines of code at which a share counts. */
const MIN_LINES = 5000;

const slots = [
  "var(--c1)",
  "var(--c2)",
  "var(--c3)",
  "var(--c4)",
  "var(--c5)",
  "var(--c6)",
];

/** A fixed palette for a known set of labels. Labels past the slots, and the
 * catch-all labels, are neutral. */
function palette(order: string[], neutral: Record<string, string> = {}) {
  return {
    order: [...order, ...Object.keys(neutral)],
    color: (label: string) =>
      neutral[label] ?? slots[order.indexOf(label)] ?? "var(--other)",
  };
}

export const categories = palette(
  ["Source code", "Test code", "Comments", "Docs", "Fixtures", "Generated"],
  { Other: "var(--other)" },
);

/** Conventional commit types. Others fold into "Other". */
export const commitTypes = palette(
  ["feat", "fix", "refactor", "test", "docs", "chore"],
  { Other: "var(--other)", Unclassified: "var(--none)" },
);

export const ages = {
  order: ["Under 7d", "7–29d", "30–89d", "90–364d", "365d+"],
  /** One hue, darker with age, mixed into the page so that it stays opaque. */
  color: (label: string) =>
    `color-mix(in oklab, var(--accent) ${[22, 40, 60, 80, 100][ages.order.indexOf(label)] ?? 100}%, var(--bg))`,
};

/** How a harness's languages share its code: each language's largest share
 * of the code at any time, and its largest number of lines. Small trees, where
 * one file is a large share, do not count. */
export interface LanguageStats {
  peak: Record<string, number>;
  size: Record<string, number>;
}

export function languageStats({
  day,
  lines,
}: Full["languages"]): LanguageStats {
  const peak: Record<string, number> = {};
  const size: Record<string, number> = {};
  const entries = Object.entries(lines);
  day.forEach((_, i) => {
    const total = entries.reduce((sum, [, v]) => sum + v[i]!, 0);
    if (total < MIN_LINES) return;
    for (const [lang, v] of entries) {
      peak[lang] = Math.max(peak[lang] ?? 0, v[i]! / total);
      size[lang] = Math.max(size[lang] ?? 0, v[i]!);
    }
  });
  return { peak, size };
}

/** The languages with a color of their own: those with the largest share of a
 * harness's code at any time, so that a language that left, such as Go in
 * OpenCode, keeps its color. Largest overall first; the rest are "Other". */
export function leadingLanguages(stats: LanguageStats[]) {
  const peak = new Map<string, number>();
  const size = new Map<string, number>();
  for (const s of stats) {
    for (const [lang, v] of Object.entries(s.peak))
      peak.set(lang, Math.max(peak.get(lang) ?? 0, v));
    for (const [lang, v] of Object.entries(s.size))
      size.set(lang, Math.max(size.get(lang) ?? 0, v));
  }
  const top = [...peak.keys()]
    .filter((l) => languageColors[l])
    .sort((a, b) => peak.get(b)! - peak.get(a)!)
    .slice(0, LANGUAGES)
    .sort((a, b) => size.get(b)! - size.get(a)!);
  const color = (label: string) => languageColors[label] ?? "var(--other)";
  return {
    order: [...top, "Other"],
    color,
    /** A language's label: its own, or "Other" past the leading ones. */
    fold: (label: string) => (top.includes(label) ? label : "Other"),
  };
}

/** Text that reads on a fill of `color`: dark on a light hex color, light on a
 * dark one, and the page's text on any other. */
export function ink(color: string) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1];
  if (!hex) return "var(--fg)";
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.25 ? "#1f1f1e" : "#fbfbfa";
}

/** The parts of a stacked bar, one per label of a palette. */
export const parts = (p: {
  order: string[];
  color: (label: string) => string;
}): Part[] => p.order.map((l) => ({ id: l, label: l, color: p.color(l) }));
