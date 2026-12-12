<script lang="ts">
  import Rows from "../../charts/Rows.svelte";
  import { nameOf } from "../../lib/harnesses";
  import type { Stat } from "../data";

  type Pair = {
    id: string;
    primary: Stat;
    secondary?: Stat;
    difference?: string;
  };
  let {
    rows,
    labels,
    scale,
    ticks,
    tickLabel,
    format,
    unit,
  }: {
    rows: Pair[];
    labels: [string, string];
    scale: (value: number) => number;
    ticks: number[];
    tickLabel: (tick: number) => string;
    format: (value: number) => string;
    unit: string;
  } = $props();
  const paired = $derived(rows.some((row) => row.secondary));
</script>

{#snippet legend()}
  <div
    class="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted"
  >
    <span class="flex items-center gap-1.5">
      <i class="size-2 rounded-full bg-bar"></i>{labels[0]}
    </span>
    {#if paired}
      <span class="flex items-center gap-1.5">
        <i class="size-3 rounded-full border-[1.5px] border-muted"
        ></i>{labels[1]}
      </span>
    {/if}
    <span>{unit}</span>
  </div>
{/snippet}

{#snippet head()}
  <div class="relative mx-1.5 h-5 text-[11px] text-muted">
    {#each ticks as tick, i}
      <span
        class={[
          "absolute -translate-x-1/2 whitespace-nowrap",
          i % 2 === 1 && "max-sm:hidden",
        ]}
        style:left="{scale(tick)}%"
      >
        {tickLabel(tick)}
      </span>
    {/each}
  </div>
  <span class="text-right text-[11px] text-muted">{labels[0]}</span>
{/snippet}

{#snippet cells(row: Pair)}
  {@const a = scale(row.primary.median)}
  <div class="relative mx-1.5 h-8">
    {#each ticks as tick}
      <i class="absolute inset-y-0 w-px bg-line" style:left="{scale(tick)}%"
      ></i>
    {/each}
    <svg
      class="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
    >
      {#if row.secondary}
        {@const b = scale(row.secondary.median)}
        <line
          x1="{a}%"
          x2="{b}%"
          y1="50%"
          y2="50%"
          stroke="var(--other)"
          stroke-width="1.5"
        />
        <circle
          cx="{b}%"
          cy="50%"
          r="5.5"
          fill="var(--bg)"
          stroke="var(--muted)"
          stroke-width="1.5"
        />
      {/if}
      <circle cx="{a}%" cy="50%" r="4" fill="var(--bar)" stroke="var(--bg)" />
    </svg>
  </div>
  <span class="self-center text-right text-xs whitespace-nowrap">
    {format(row.primary.median)}
  </span>
{/snippet}

{#snippet stats(label: string, stat: Stat)}
  <div class="mt-1 flex justify-between gap-4">
    <span>{label}</span><span>{format(stat.median)}</span>
  </div>
  {#if stat.n > 1}
    <div class="flex justify-between gap-4 text-muted">
      <span>Range of {stat.n} runs</span><span>
        {format(stat.min)} to {format(stat.max)}
      </span>
    </div>
  {/if}
{/snippet}

{#snippet tip(row: Pair)}
  <div class="font-medium">{nameOf(row.id)}</div>
  {@render stats(labels[0], row.primary)}
  {#if row.secondary}{@render stats(labels[1], row.secondary)}{/if}
  {#if row.difference}
    <div class="mt-1 flex justify-between gap-4">
      <span>{labels[0]} - {labels[1]}</span><span>{row.difference}</span>
    </div>
  {/if}
{/snippet}

<Rows
  {rows}
  keyboard
  columns="minmax(0,1fr) 4rem"
  {legend}
  {head}
  {cells}
  {tip}
  label={(row) =>
    `${nameOf(row.id)}: ${labels[0]} ${format(row.primary.median)}${row.secondary ? `, ${labels[1]} ${format(row.secondary.median)}` : ""}`}
/>
