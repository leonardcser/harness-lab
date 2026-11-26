<script lang="ts">
  // Lines of code added above the axis and deleted below it, one bar per week,
  // over the harness's own time range.
  import { bisector, max } from "d3-array";
  import { scaleLinear } from "d3-scale";
  import TimePlot from "./TimePlot.svelte";
  import { xScale } from "../../lib/chart";
  import { DAY, type Week } from "../model";
  import { compact, count } from "../../lib/format";

  let { weeks, height = 150 }: { weeks: Week[]; height?: number } = $props();

  const BOTTOM = 24;
  let hover = $state.raw<(Week & { x: number }) | null>(null);
  const bars = $derived(weeks.map((w) => ({ ...w, x: Date.parse(w.day) })));
  const span = 7 * DAY;
  const domain = $derived<[number, number]>([
    bars[0]?.x ?? 0,
    (bars.at(-1)?.x ?? 0) + span,
  ]);
  const y = $derived(
    scaleLinear()
      .domain([
        -(max(weeks, (w) => w.deleted) || 1),
        max(weeks, (w) => w.added) || 1,
      ])
      .nice(4)
      .range([height - BOTTOM, 4]),
  );
  const yTicks = $derived(y.ticks(4));
  const x = $derived(xScale("time", domain, [0, 1]));
  const bar = $derived(span / (domain[1] - domain[0]));
  const barWidth = $derived(`max(1px, calc(${bar * 100}% - 1px))`);
  const nearest = bisector<{ x: number }, number>((b) => b.x + span / 2).center;
  const probe = (fraction: number, width: number) => {
    const b = bars[nearest(bars, x.invert(fraction))];
    hover =
      b && Math.abs(x(b.x) + bar / 2 - fraction) < Math.max(bar, 6 / width)
        ? b
        : null;
  };
</script>

{#if bars.length}
  <TimePlot
    {height}
    label="Lines added and deleted per week"
    {domain}
    {yTicks}
    {y}
    formatY={(t) => compact(Math.abs(t))}
    zeroLine
    {probe}
    clear={() => (hover = null)}
    tipX={hover ? x(hover.x) + bar : undefined}
    tipY={4}
  >
    {#snippet marks()}
      {#each bars as b (b.day)}
        <g opacity={hover && hover.day !== b.day ? 0.45 : 1}>
          <rect
            x={`${100 * x(b.x)}%`}
            style:width={barWidth}
            y={y(b.added)}
            height={y(0) - y(b.added)}
            fill="var(--added)"
          />
          <rect
            x={`${100 * x(b.x)}%`}
            style:width={barWidth}
            y={y(0)}
            height={y(-b.deleted) - y(0)}
            fill="var(--remove)"
          />
        </g>
      {/each}
    {/snippet}
    {#snippet tooltip()}
      {#if hover}
        <div class="mb-1 text-muted">Week of {hover.day}</div>
        <div class="flex justify-between gap-4">
          <span class="flex items-center gap-1.5">
            <i class="size-2 bg-added"></i>Added
          </span>{count(hover.added)}
        </div>
        <div class="flex justify-between gap-4">
          <span class="flex items-center gap-1.5">
            <i class="size-2 bg-remove"></i>Deleted
          </span>{count(hover.deleted)}
        </div>
        <div class="flex justify-between gap-4 text-muted">
          <span>Commits</span>{count(hover.commits)}
        </div>
      {/if}
    {/snippet}
  </TimePlot>
{/if}
