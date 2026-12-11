import profiles from "../data/harness-features.json";
import { REVIEWED_IDS, type ReviewedHarnessId } from "./reviews";
import {
  FEATURES,
  unverified,
  type Cell,
  type FeatureId,
  type Review,
} from "./features";

const reviewedCells = profiles as Record<ReviewedHarnessId, Review["cells"]>;

const cellFor = (harness: ReviewedHarnessId, feature: FeatureId): Cell =>
  reviewedCells[harness][feature] ?? unverified;

export type { Cell, Level } from "./features";

export type Feature = {
  id: FeatureId;
  label: string;
  /** What the row means, shown on hover. */
  hint?: string;
  cells: Record<ReviewedHarnessId, Cell>;
};
export type Group = { label: string; features: Feature[] };

const GLANCE_GROUP = "At a glance";

const definitions = Object.entries(FEATURES) as [
  FeatureId,
  (typeof FEATURES)[FeatureId],
][];
const featureIds = definitions
  .filter(([, { group }]) => group !== GLANCE_GROUP)
  .map(([id]) => id);
// Publish feature reviews as a whole, without hiding known facts at a glance.
const incomplete = new Set(
  REVIEWED_IDS.filter((harness) =>
    featureIds.some((id) => cellFor(harness, id).level === "unknown"),
  ),
);

const groups: Group[] = [];
for (const [id, info] of definitions) {
  const feature: Feature = {
    id,
    label: info.label,
    hint: "hint" in info ? info.hint : undefined,
    cells: Object.fromEntries(
      REVIEWED_IDS.map((harness) => [
        harness,
        info.group !== GLANCE_GROUP && incomplete.has(harness)
          ? unverified
          : cellFor(harness, id),
      ]),
    ) as Record<ReviewedHarnessId, Cell>,
  };
  const group = groups.find((g) => g.label === info.group);
  if (group) group.features.push(feature);
  else groups.push({ label: info.group, features: [feature] });
}

/** What each harness is built with and what it runs on. */
export const GLANCE: Feature[] = groups
  .find((g) => g.label === GLANCE_GROUP)!
  .features.filter(({ id }) => id !== "localModels");
/** What a user meets day to day, grouped by area. */
export const GROUPS: Group[] = groups.filter((g) => g.label !== GLANCE_GROUP);

/** Only complete reviews get a score; support in part counts as half. */
export function featureScore(
  harness: ReviewedHarnessId,
  groups: Group[],
): number | undefined {
  let score = 0;
  for (const { features } of groups) {
    for (const feature of features) {
      const { level } = feature.cells[harness];
      if (level === "unknown") return undefined;
      score += { yes: 1, some: 0.5, no: 0 }[level];
    }
  }
  return score;
}

export const RANKED = [...REVIEWED_IDS].sort(
  (a, b) => (featureScore(b, GROUPS) ?? -1) - (featureScore(a, GROUPS) ?? -1),
);
