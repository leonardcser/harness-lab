<script lang="ts">
  import { max } from "d3-array";
  import { span } from "../../lib/chart";
  import { nameOf } from "../../lib/harnesses";
  import type { Row, Stat } from "../data";
  import Rows from "../../charts/Rows.svelte";

  let { rows, format }: { rows: Row[]; format: (v: number) => string } =
    $props();

  const top = $derived(max(rows, (r) => r.stat.median) || 1);
</script>

{#snippet cells(row: Row)}
  <div class="flex h-8 items-center">
    <div
      class="h-4 shrink-0 bg-bar"
      style:width={span(row.stat.median / top, "4.5rem")}
    ></div>
    <span class="pl-2 text-xs whitespace-nowrap">
      {format(row.stat.median)}
    </span>
  </div>
{/snippet}

{#snippet stats(s: Stat, label: string)}
  <div class="mt-1 flex justify-between gap-4">
    <span>{label}</span><span>{format(s.median)}</span>
  </div>
  {#if s.n > 1}
    <div class="flex justify-between gap-4 text-muted">
      <span>Range of {s.n} runs</span>
      <span>{format(s.min)} to {format(s.max)}</span>
    </div>
  {/if}
{/snippet}

{#snippet tip(row: Row)}
  <div class="font-medium">{nameOf(row.id)}</div>
  {@render stats(row.stat, row.stat.n > 1 ? "Median" : "Value")}
{/snippet}

<div aria-hidden="true"></div>
<Rows
  {rows}
  label={(row) => `${nameOf(row.id)}: ${format(row.stat.median)}`}
  {cells}
  {tip}
/>
