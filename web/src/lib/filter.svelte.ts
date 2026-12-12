// The harnesses that the reader hides, in every study. The choice stays across
// pages and visits.
//
// The static page uses the scope defaults. An inline script in the layout marks
// <html> with the saved choice before the first paint: `data-hide` lists the
// hidden ids, and CSS hides each element marked `data-harness` with one of
// them; `--harness-count` holds the count that the filter's button shows. Islands that
// compute from the choice see it only once they have mounted, so that their
// first render matches the static HTML that they take over.
import { onMount } from "svelte";
import { REVIEWED_IDS } from "../harnesses/reviews";
import home from "../data/home.json";
import { RESOURCE_IDS, RUN } from "../bench/data";
import { IDS, ordered } from "./harnesses";
import type { StudyId } from "./route";

export type FilterScope = "site" | "harnesses" | StudyId;
export const KEY = "agent-visibility";
export const LEGACY_KEY = "hidden-harnesses";
type Preferences = Record<string, boolean>;
type Options = { ids: string[]; defaults: string[] };
const codebaseIds = ordered(Object.keys(home.codebase.agents));
const suiteIds = ordered(Object.keys(home.suite.agents));
const outsideWorkload = (id: string) => !(id in RUN.manifest.config.versions);
export const comparedIds = ordered(
  new Set([...REVIEWED_IDS, ...codebaseIds, ...suiteIds, ...RESOURCE_IDS]),
);
const defaultCodebase = new Set([
  "codex",
  "fx",
  "opencode",
  "pi",
  "smelt",
  "omp",
]);
const defaultHarnesses = new Set([...defaultCodebase, "claude-code"]);
export const filters: Record<FilterScope, Options> = {
  site: { ids: comparedIds, defaults: [] },
  harnesses: {
    ids: ordered(REVIEWED_IDS),
    defaults: REVIEWED_IDS.filter((id) => !defaultHarnesses.has(id)),
  },
  suite: { ids: suiteIds, defaults: suiteIds.filter(outsideWorkload) },
  bench: { ids: RESOURCE_IDS, defaults: RESOURCE_IDS.filter(outsideWorkload) },
  codebase: {
    ids: codebaseIds,
    defaults: codebaseIds.filter((id) => !defaultCodebase.has(id)),
  },
};

/** Also runs inline in the layout before the page hydrates. */
export function saved(
  key: string,
  legacyKey: string,
  ids: string[],
): Preferences {
  try {
    const value = JSON.parse(
      localStorage.getItem(key) ?? localStorage.getItem(legacyKey) ?? "null",
    );
    if (Array.isArray(value)) {
      return Object.fromEntries(
        ids.filter((id) => value.includes(id)).map((id) => [id, true]),
      );
    }
    if (value && typeof value === "object") {
      return Object.fromEntries(
        ids
          .filter((id) => typeof value[id] === "boolean")
          .map((id) => [id, value[id]]),
      );
    }
  } catch {}
  return {};
}

export function hiddenFor(
  { ids, defaults }: Options,
  preferences: Preferences,
): string[] {
  return ids.filter((id) => preferences[id] ?? defaults.includes(id));
}

let preferences = $state.raw<Preferences>({});
if (!import.meta.env.SSR) {
  const load = () => (preferences = saved(KEY, LEGACY_KEY, IDS));
  load();
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) load();
  });
}

/** Mark the page with the hidden harnesses, out of `total`. The layout's
 * inline script runs it too, so it stands alone. */
export function mark(root: HTMLElement, hidden: string[], total: number) {
  const visible = total - hidden.length;
  root.style.setProperty("--visible-harnesses", String(visible));
  root.toggleAttribute("data-empty-selection", visible === 0);
  if (hidden.length) {
    root.dataset.hide = hidden.join(" ");
    root.style.setProperty(
      "--harness-count",
      `"${total - hidden.length} of ${total}"`,
    );
  } else {
    delete root.dataset.hide;
    root.style.removeProperty("--harness-count");
  }
}

/** Start with the scope default so hydration matches the static HTML. */
export function useFilter(scope: FilterScope = "site") {
  const options = filters[scope];
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  const hidden = $derived(
    mounted ? hiddenFor(options, preferences) : options.defaults,
  );
  const store = (choice: Preferences) => {
    preferences = choice;
    try {
      localStorage.setItem(KEY, JSON.stringify(choice));
    } catch {
      // Keep the choice for this page if storage is unavailable.
    }
    mark(
      document.documentElement,
      hiddenFor(options, choice),
      options.ids.length,
    );
  };
  return {
    ids: options.ids,
    get hidden() {
      return hidden;
    },
    shown: (id: string) => !hidden.includes(id),
    toggle(id: string) {
      store({ ...preferences, [id]: !hidden.includes(id) });
    },
    get isDefault() {
      return !options.ids.some((id) => preferences[id] !== undefined);
    },
    setAll(shown: boolean) {
      store({
        ...preferences,
        ...Object.fromEntries(options.ids.map((id) => [id, !shown])),
      });
    },
    reset() {
      const choice = { ...preferences };
      for (const id of options.ids) delete choice[id];
      store(choice);
    },
  };
}

/** CSS that hides the elements of each hidden harness. */
export const hideRules = () =>
  IDS.map(
    (id) =>
      `html[data-hide~="${id}"] [data-harness="${id}"]{display:none!important}`,
  ).join("");
