<script lang="ts">
  import type { Snippet } from "svelte";

  // A tooltip at pixel `x`, `y` of its positioned parent. It sits right of the
  // point, or left of it when that does not fit. On touch it can extend
  // above or below the chart to clear the finger.
  let {
    x,
    y,
    above = false,
    children,
  }: { x: number; y: number; above?: boolean; children: Snippet } = $props();
  let tip = $state<HTMLElement>();
  let width = $state(0);
  let height = $state(0);
  const left = $derived.by(() => {
    const box = tip?.offsetParent?.clientWidth ?? 0;
    const side = x + 12 + width > box ? x - 12 - width : x + 12;
    return Math.max(0, Math.min(side, box - width));
  });
  const top = $derived.by(() => {
    const box = tip?.offsetParent?.clientHeight ?? 0;
    if (above) {
      // Near the first row, clamping to the top would put the tip under the finger.
      return y < height + 32 && y < box / 2 ? y + 32 : y - 32 - height;
    }
    return Math.max(0, Math.min(y + 12, box - height));
  });
</script>

<div
  bind:this={tip}
  bind:offsetWidth={width}
  bind:offsetHeight={height}
  class="pointer-events-none absolute z-20 w-max max-w-72 min-w-40 border border-line bg-bg px-2.5 py-2 text-xs shadow-sm"
  style:left="{left}px"
  style:top="{top}px"
  role="status"
>
  {@render children()}
</div>
