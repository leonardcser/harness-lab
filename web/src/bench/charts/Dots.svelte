<script lang="ts">
  import Rows from "../../charts/Rows.svelte";
  import { nameOf } from "../../lib/harnesses";
  import type { Stat } from "../data";

  type DotRow = {
    id: string;
    values: (Stat | undefined)[];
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
    ranges = false,
  }: {
    ranges?: boolean;
    rows: DotRow[];
    labels: string[];
    scale: (value: number) => number;
    ticks: number[];
    tickLabel: (tick: number) => string;
    format: (value: number) => string;
    unit: string;
  } = $props();
  const visible = $derived(labels.map((_, i) => rows.some((r) => r.values[i])));
  const describe = (row: DotRow) =>
    row.values
      .flatMap((stat, i) =>
        stat
          ? [
              `${labels[i]} ${format(stat.median)}${ranges && stat.n > 1 ? `, range ${format(stat.min)} to ${format(stat.max)}` : ""}`,
            ]
          : [],
      )
      .join(", ");
</script>

{#snippet marker(i: number, x: number)}
  {#if i === 0}
    <circle cx="{x}%" cy="50%" r="4" fill="var(--bar)" stroke="var(--bg)" />
  {:else if i === 1}
    <circle
      cx="{x}%"
      cy="50%"
      r="5.5"
      fill="var(--bg)"
      stroke="var(--muted)"
      stroke-width="1.5"
    />
  {:else}
    <svg x="{x}%" y="50%" class="overflow-visible">
      <path
        d="M0,-8 8,0 0,8 -8,0Z"
        fill="var(--bg)"
        stroke="var(--bar)"
        stroke-width="1.5"
      />
    </svg>
  {/if}
{/snippet}

{#snippet legend()}
  <div
    class="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted"
  >
    {#if labels.length > 1}
      {#each labels as label, i}
        {#if visible[i]}
          <span class="flex items-center gap-1.5">
            <svg class="size-3 overflow-visible" aria-hidden="true">
              {@render marker(i, 50)}
            </svg>{label}
          </span>
        {/if}
      {/each}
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

{#snippet cells(row: DotRow)}
  {@const points = row.values.flatMap((stat, i) =>
    stat ? [{ i, x: scale(stat.median), stat }] : [],
  )}
  {@const positions = points.map((p) => p.x)}
  <div class="relative mx-1.5 h-8">
    {#each ticks as tick}
      <i class="absolute inset-y-0 w-px bg-line" style:left="{scale(tick)}%"
      ></i>
    {/each}
    <svg
      class="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
    >
      {#if !ranges && positions.length > 1}
        <line
          x1="{Math.min(...positions)}%"
          x2="{Math.max(...positions)}%"
          y1="50%"
          y2="50%"
          stroke="var(--other)"
          stroke-width="1.5"
        />
      {/if}
      {#each points.toReversed() as { i, x, stat }}
        {@const offset = ranges && points.length > 1 ? (i === 0 ? -7 : 7) : 0}
        <g transform={`translate(0 ${offset})`}>
          {#if ranges && stat.n > 1}
            <line
              x1="{scale(stat.min)}%"
              x2="{scale(stat.max)}%"
              y1="50%"
              y2="50%"
              stroke={i === 0 ? "var(--bar)" : "var(--muted)"}
              stroke-width="2"
            />
          {/if}
          {@render marker(i, x)}
        </g>
      {/each}
    </svg>
  </div>
  <span class="self-center text-right text-xs whitespace-nowrap">
    {row.values[0] ? format(row.values[0].median) : "-"}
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

{#snippet tip(row: DotRow)}
  <div class="font-medium">{nameOf(row.id)}</div>
  {#each row.values as stat, i}
    {#if stat}{@render stats(labels[i]!, stat)}{/if}
  {/each}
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
  label={(row) => `${nameOf(row.id)}: ${describe(row)}`}
/>
