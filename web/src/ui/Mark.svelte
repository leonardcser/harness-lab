<script lang="ts">
  import { MARK_SIZE, markPaths, type MarkId } from "../lib/marks";

  let { of }: { of: MarkId } = $props();
</script>

<svg
  class="size-3.5 shrink-0"
  viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`}
  shape-rendering={of === "lab" || of === "suite"
    ? "geometricPrecision"
    : "crispEdges"}
  aria-hidden="true"
>
  {#each markPaths(of) as { tone, d } (tone)}
    <path {d} fill={`var(--${tone})`} />
  {/each}
</svg>
