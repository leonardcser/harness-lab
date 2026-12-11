<script lang="ts">
  // Lines by label over time, stacked, over the harness's own time range, so
  // that its height shows growth and its bands the mix.
  import { bisector } from "d3-array";
  import { scaleLinear } from "d3-scale";
  import { area, stack } from "d3-shape";
  import TimePlot from "./TimePlot.svelte";
  import type { Dated } from "../model";
  import { compact, count, share } from "../../lib/format";
  import { xScale } from "../../lib/chart";
  import { DIM, useFocus } from "../../lib/focus.svelte";

  type Sample = {
    x: number;
    day: string;
    total: number;
    parts: Map<string, number>;
  };
  let {
    rows,
    order,
    color,
    height = 200,
    calendar,
    percent = false,
  }: {
    rows: Dated[];
    /** Labels in stack order, bottom first. Others fold into the last label. */
    order: string[];
    color: (label: string) => string;
    height?: number;
    calendar?: [number, number];
    percent?: boolean;
  } = $props();

  const BOTTOM = 18;
  const TOP = 6;
  let hover = $state.raw<Sample | null>(null);
  const focus = useFocus();

  const samples = $derived.by(() => {
    const days = new Map<string, Sample>();
    const fallback = order.at(-1)!;
    for (const r of rows) {
      let s = days.get(r.day);
      if (!s) {
        s = { x: Date.parse(r.day), day: r.day, total: 0, parts: new Map() };
        days.set(r.day, s);
      }
      const label = order.includes(r.label) ? r.label : fallback;
      s.parts.set(label, (s.parts.get(label) ?? 0) + r.value);
      s.total += r.value;
    }
    return [...days.values()].sort((a, b) => a.x - b.x);
  });
  const y = $derived(
    scaleLinear(
      [0, percent ? 1 : Math.max(1, ...samples.map((s) => s.total))],
      [height - BOTTOM, TOP],
    ).nice(4),
  );
  const yTicks = $derived(y.ticks(4));
  const domain = $derived<[number, number]>(
    calendar ?? [
      samples[0]?.x ?? 0,
      Math.max(samples.at(-1)?.x ?? 1, (samples[0]?.x ?? 0) + 1),
    ],
  );
  const x = $derived(xScale("time", domain, [0, 1]));
  const layers = $derived(
    stack<Sample>()
      .keys(order)
      .value(
        (s, key) => (s.parts.get(key) ?? 0) / (percent ? s.total || 1 : 1),
      )(samples),
  );
  const shape = $derived(
    area<[number, number] & { data: Sample }>()
      .digits(6)
      .x((p) => x(p.data.x))
      .y0((p) => y(p[0]))
      .y1((p) => y(p[1])),
  );
  const nearest = bisector<Sample, number>((s) => s.x).center;
  const probe = (fraction: number) => {
    hover = samples[nearest(samples, x.invert(fraction))] ?? null;
  };
</script>

{#if samples.length}
  <TimePlot
    {height}
    label={percent
      ? "Share of surviving lines by age"
      : "Stacked lines of code over time"}
    {domain}
    {yTicks}
    {y}
    formatY={percent ? share : compact}
    {probe}
    clear={() => (hover = null)}
    tipX={hover ? x(hover.x) : undefined}
  >
    {#snippet marks()}
      <svg
        width="100%"
        {height}
        viewBox={`0 0 1 ${height}`}
        preserveAspectRatio="none"
      >
        {#each layers as layer (layer.key)}
          <path
            d={shape(layer as never)}
            fill={color(layer.key)}
            class="transition-opacity"
            style:opacity={focus.dims(layer.key) ? DIM : 1}
          />
        {/each}
      </svg>
      {#if hover}
        <line
          x1={`${100 * x(hover.x)}%`}
          x2={`${100 * x(hover.x)}%`}
          y1={TOP}
          y2={height - BOTTOM}
          class="stroke-fg"
          stroke-width="1"
        />
      {/if}
    {/snippet}
    {#snippet tooltip()}
      {#if hover}
        {@const h = hover}
        <div class="mb-1 text-muted">{h.day} · {count(h.total)} lines</div>
        <!-- Top to bottom, as stacked. -->
        {#each order
          .filter((l) => h.parts.get(l))
          .toReversed() as label (label)}
          <div class="flex items-center justify-between gap-4">
            <span class="flex items-center gap-1.5">
              <i class="size-2 shrink-0" style:background={color(label)}
              ></i>{label}
            </span>
            <span>{share(h.parts.get(label)! / h.total)}</span>
          </div>
        {/each}
      {/if}
    {/snippet}
  </TimePlot>
{/if}
