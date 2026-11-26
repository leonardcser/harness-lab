// The harnesses that the reader hides, in every study. The choice stays across
// pages and visits.
//
// The static page shows every harness. An inline script in the layout marks
// <html> with the saved choice before the first paint: `data-hide` lists the
// hidden ids, and CSS hides each element marked `data-harness` with one of
// them; `--agents` holds the count that the filter's button shows. Islands that
// compute from the choice see it only once they have mounted, so that their
// first render matches the static HTML that they take over.
import { onMount } from "svelte";
import { IDS } from "./harnesses";

export const KEY = "hidden-harnesses";

function saved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => IDS.includes(id)) : [];
  } catch {
    return [];
  }
}

const filter = $state({
  hidden: import.meta.env.SSR ? [] : saved(),
});

// A page kept for going back may show after the choice changed on another page.
if (!import.meta.env.SSR)
  window.addEventListener(
    "pageshow",
    (e) => e.persisted && (filter.hidden = saved()),
  );

/** Mark the page with the hidden harnesses, out of `total`. The layout's
 * inline script runs it too, so it stands alone. */
export function mark(root: HTMLElement, hidden: string[], total: number) {
  if (hidden.length) {
    root.dataset.hide = hidden.join(" ");
    root.style.setProperty(
      "--agents",
      `"${total - hidden.length} of ${total}"`,
    );
  } else {
    delete root.dataset.hide;
    root.style.removeProperty("--agents");
  }
}

function store(hidden: string[]) {
  filter.hidden = hidden;
  localStorage.setItem(KEY, JSON.stringify(hidden));
  mark(document.documentElement, hidden, IDS.length);
}

/** The choice as an island sees it: every harness shows until it mounts. */
export function useFilter() {
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  const hidden = () => (mounted ? filter.hidden : []);
  return {
    get hidden() {
      return hidden();
    },
    shown: (id: string) => !hidden().includes(id),
  };
}

/** Show or hide a harness. The last one shown stays shown. */
export function toggle(id: string) {
  if (filter.hidden.includes(id)) store(filter.hidden.filter((h) => h !== id));
  else if (IDS.length - filter.hidden.length > 1) store([...filter.hidden, id]);
}

export const showAll = () => store([]);

/** CSS that hides the elements of each hidden harness. */
export const hideRules = () =>
  IDS.map(
    (id) =>
      `html[data-hide~="${id}"] [data-harness="${id}"]{display:none!important}`,
  ).join("");
