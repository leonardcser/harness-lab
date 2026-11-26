<script lang="ts">
  import type { Snippet } from "svelte";

  // A tooltip at pixel `x`, `y` of its positioned parent. It sits right of the
  // point, or left of it when that does not fit, and never leaves the parent.
  // A tooltip `above` the point clears the finger that points at it.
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
    const at = above ? y - 32 - height : y + 12;
    return Math.max(0, Math.min(at, box - height));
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
