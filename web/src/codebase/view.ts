// The view of the codebase pages, from the params of the route:
// t=age aligns time by repository age, s=N smooths weekly activity.

export const SMOOTHING = [0, 14, 30, 90] as const;
const DEFAULT_SMOOTH = 30;

export interface View {
  /** Align time by repository age instead of calendar date. */
  byAge: boolean;
  /** Trailing window in days for weekly activity. */
  smooth: number;
}

export function readView(params: Record<string, string>): View {
  const smooth = Number(params.s ?? DEFAULT_SMOOTH);
  return {
    byAge: params.t === "age",
    smooth: (SMOOTHING as readonly number[]).includes(smooth)
      ? smooth
      : DEFAULT_SMOOTH,
  };
}

/** The params of a view, without those at their default. */
export const viewParams = (v: View): Record<string, string | undefined> => ({
  t: v.byAge ? "age" : undefined,
  s: v.smooth === DEFAULT_SMOOTH ? undefined : String(v.smooth),
});
