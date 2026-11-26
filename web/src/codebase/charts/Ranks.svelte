<script lang="ts">
  // The largest items of a list, each with a bar to scale.
  import type { Amount } from "../model";
  import { compact, count } from "../../lib/format";

  let {
    items,
    color,
    limit = 8,
  }: { items: Amount[]; color: string; limit?: number } = $props();
  const shown = $derived(items.slice(0, limit));
  const top = $derived(shown[0]?.value || 1);
  /** A path keeps its last two parts, as the rest is mostly shared. */
  const short = (label: string) => {
    const parts = label.split("/");
    return parts.length > 2 ? `…/${parts.slice(-2).join("/")}` : label;
  };
</script>

<ol class="space-y-2 text-xs">
  {#each shown as item (item.label)}
    <li title={`${item.label}: ${count(item.value)}`}>
      <div class="flex justify-between gap-3">
        <span class="truncate">{short(item.label)}</span>
        <span class="text-muted">{compact(item.value)}</span>
      </div>
      <div class="mt-1 h-0.5 bg-line">
        <div
          class="h-full"
          style:width="{(item.value / top) * 100}%"
          style:background={color}
        ></div>
      </div>
    </li>
  {/each}
</ol>
