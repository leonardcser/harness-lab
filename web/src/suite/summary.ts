import type { Result, Tone } from "./suite";

export function graded(tone: Result | Tone) {
  return tone === "pass" || tone === "fail" || tone === "gap";
}

export function incomplete(result: Result) {
  return result === "skip" || result === "unstable";
}

export function common(tones: Tone[]) {
  return tones.length > 0 && tones.every((t) => graded(t) || t === "label");
}

/** One outcome per variant. Multiple failing variants can share a check. */
export function summarize(variants: { check: string; tone: Tone }[]) {
  const count = { pass: 0, fail: 0, gap: 0, unsupported: 0, tested: 0 };
  const problems = new Map<string, { fail: number; gap: number }>();
  for (const { check, tone } of variants) {
    if (tone === "unsupported") {
      count.unsupported++;
      continue;
    }
    if (!graded(tone)) continue;
    count[tone]++;
    count.tested++;
    if (tone === "fail" || tone === "gap") {
      const problem = problems.get(check) ?? { fail: 0, gap: 0 };
      problem[tone]++;
      problems.set(check, problem);
    }
  }
  return { count, problems };
}
