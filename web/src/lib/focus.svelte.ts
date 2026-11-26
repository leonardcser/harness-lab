// The label that a figure's legend points at. Its charts dim the others, so
// that one harness, part or band stands out.
import { getContext, setContext } from "svelte";

/** The opacity of what a focus dims. */
export const DIM = 0.15;

export class Focus {
  label = $state<string | null>(null);

  /** Whether `label` gives way to another one in focus. */
  dims(label: string) {
    return this.label !== null && this.label !== label;
  }

  /** Handlers that put `label` in focus while the pointer is over an
   * element. */
  on(label: string) {
    return {
      onpointerenter: () => (this.label = label),
      onpointerleave: () => (this.label = null),
    };
  }
}

const KEY = Symbol("focus");

/** A focus shared by the legends and charts inside the caller. */
export const provideFocus = () => setContext(KEY, new Focus());

/** The focus of the figure around the caller, or one of its own. */
export const useFocus = () => getContext<Focus | undefined>(KEY) ?? new Focus();
