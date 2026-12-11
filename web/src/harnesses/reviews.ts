import reviews from "../data/harness-reviews.json";

export const REVIEWS = reviews;
export type ReviewedHarnessId = keyof typeof REVIEWS;
export const REVIEWED_IDS = Object.keys(REVIEWS) as ReviewedHarnessId[];

export const reviewMonth = REVIEWED_IDS.map((harness) => REVIEWS[harness].month)
  .sort()
  .at(-1)!;
export const reviewMonthLabel = new Date(
  `${reviewMonth}-01T00:00:00Z`,
).toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" });
