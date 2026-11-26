// The view settings that the islands of a page share. The build renders the
// defaults; after mount the state takes the query of the address, and a change
// writes back to it.
import { onMount } from "svelte";
import { readView, viewParams, type View } from "./view";

const view = $state<View>(readView({}));
let read = false;

function load() {
  if (read) return;
  read = true;
  Object.assign(
    view,
    readView(Object.fromEntries(new URLSearchParams(location.search))),
  );
}

/** The view as an island sees it: the defaults until it has mounted, so that
 * its first render matches the static HTML. */
export function useView() {
  let mounted = $state(false);
  onMount(() => {
    load();
    mounted = true;
  });
  const now = () => (mounted ? view : readView({}));
  return {
    get byAge() {
      return now().byAge;
    },
    get smooth() {
      return now().smooth;
    },
  };
}

export function setView(change: Partial<View>) {
  load();
  Object.assign(view, change);
  const query = new URLSearchParams(
    Object.entries(viewParams(view)).filter(
      (e): e is [string, string] => e[1] !== undefined,
    ),
  ).toString();
  history.replaceState(
    history.state,
    "",
    location.pathname + (query ? `?${query}` : "") + location.hash,
  );
}
