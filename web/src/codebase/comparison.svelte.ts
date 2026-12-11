import { useFilter } from "../lib/filter.svelte";

export function useComparison() {
  return { includes: useFilter("codebase").shown };
}
