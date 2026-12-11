import registry from "../data/harnesses.json";

export const HARNESSES = registry;
export type Harness = (typeof HARNESSES)[number];

export const IDS = HARNESSES.map((h) => h.id);

const byId = new Map(HARNESSES.map((h) => [h.id, h]));

/** The harness of an id, if it is known. */
export const harnessOf = (id: string): Harness | undefined => byId.get(id);

/** The display name of a harness, or its id if it is unknown. */
export const nameOf = (id: string): string => byId.get(id)?.name ?? id;

/** A harness's line and mark color. */
export const colorOf = (id: string): string =>
  byId.get(id)?.color ?? "var(--faint)";

/** Use the same order for every subset of the registry. */
export const ordered = (ids: Iterable<string>): string[] => [...ids].sort();
