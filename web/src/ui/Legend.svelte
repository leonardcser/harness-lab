<script lang="ts">
  // Swatches for the labels of a chart, in the chart's order. Hover a label to
  // put it in focus. An item's `key` is what the chart focuses, its label if
  // none. `children` adds entries that take no focus, such as a reference line.
  import type { Snippet } from "svelte";
  import { DIM, useFocus } from "../lib/focus.svelte";

  let {
    items,
    children,
  }: {
    items: { label: string; color: string; key?: string }[];
    children?: Snippet;
  } = $props();
  const focus = useFocus();
</script>

<ul class="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
  {#each items as item (item.key ?? item.label)}
    {@const key = item.key ?? item.label}
    <li
      class="flex cursor-default items-center gap-1.5 transition-opacity"
      style:opacity={focus.dims(key) ? DIM * 2 : 1}
      {...focus.on(key)}
    >
      <i class="size-2.5 shrink-0" style:background={item.color}
      ></i>{item.label}
    </li>
  {/each}
  {#if children}<li class="flex items-center gap-1.5">
      {@render children()}
    </li>{/if}
</ul>
