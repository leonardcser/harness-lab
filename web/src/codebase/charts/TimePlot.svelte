<script lang="ts">
  import type { Snippet } from "svelte";
  import { fitTicks, labelWidth, xScale } from "../../lib/chart";
  import { month } from "../../lib/format";
  import { scrub } from "../../lib/scrub";
  import Tip from "../../ui/Tip.svelte";

  let {
    height,
    label,
    domain,
    yTicks,
    y,
    formatY,
    zeroLine = false,
    probe,
    clear,
    marks,
    tipX,
    tipY = 0,
    tooltip,
  }: {
    height: number;
    label: string;
    domain: [number, number];
    yTicks: number[];
    y: (value: number) => number;
    formatY: (value: number) => string;
    zeroLine?: boolean;
    /** Horizontal position as a fraction of the plot, and plot width in pixels. */
    probe: (fraction: number, width: number) => void;
    clear: () => void;
    marks: Snippet;
    tipX?: number;
    tipY?: number;
    tooltip: Snippet;
  } = $props();

  let plotWidth = $state(0);
  const left = $derived(
    Math.max(0, ...yTicks.map((t) => labelWidth(formatY(t)))) + 8,
  );
  const x = $derived(xScale("time", domain, [0, 1]));
  const formatX = (v: number) => month(new Date(v));
  function ticks(room: number) {
    const scale = xScale("time", domain, [0, room]);
    const dates = scale.ticks(0);
    return fitTicks(dates.length ? dates : [domain[0]], scale, formatX, room);
  }
</script>

{#snippet axis(room: number, classes: string)}
  <g class={classes}>
    {#each ticks(room) as t (t.v)}
      <text
        x={`${100 * x(t.v)}%`}
        y={height - 4}
        text-anchor={t.anchor}
        class="fill-muted text-[11px]"
      >
        {t.text}
      </text>
    {/each}
  </g>
{/snippet}

<div class="@container relative" style:height={`${height}px`}>
  <div
    class="absolute inset-y-0 right-0"
    style:left={`${left}px`}
    bind:clientWidth={plotWidth}
  >
    <svg
      width="100%"
      {height}
      role="img"
      aria-label={label}
      class="block overflow-visible"
      {@attach scrub((p) => {
        if (plotWidth) probe(p.x / plotWidth, plotWidth);
      }, clear)}
    >
      {#each yTicks as t (t)}
        <line
          x1="0"
          x2="100%"
          y1={y(t)}
          y2={y(t)}
          class={zeroLine && t === 0 ? "stroke-faint/50" : "stroke-line"}
        />
        <text
          x="-8"
          y={y(t)}
          dy="0.35em"
          text-anchor="end"
          class="fill-muted text-[11px]"
        >
          {formatY(t)}
        </text>
      {/each}
      {@render marks()}
      {@render axis(175, "@min-[22rem]:hidden")}
      {@render axis(290, "hidden @min-[22rem]:block @min-[32rem]:hidden")}
      {@render axis(450, "hidden @min-[32rem]:block @min-[46rem]:hidden")}
      {@render axis(670, "hidden @min-[46rem]:block")}
    </svg>
  </div>
  {#if tipX !== undefined}
    <Tip x={left + tipX * plotWidth} y={tipY}>
      {@render tooltip()}
    </Tip>
  {/if}
</div>
