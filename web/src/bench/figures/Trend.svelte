<script lang="ts">
  // A figure of one line per agent, for the agents that the reader shows.
  import type { Snippet } from "svelte";
  import Lines, { type Series } from "../../charts/Lines.svelte";
  import { FORMATS, type FormatName } from "../units";
  import type { XKind } from "../../lib/chart";
  import { useFilter } from "../../lib/filter.svelte";
  import Figure from "../../ui/Figure.svelte";

  let {
    title,
    note,
    series,
    yFormat,
    xFormat,
    xLabels,
    xLabel,
    xTicks,
    x,
    unit,
    more,
  }: {
    title: string;
    note?: string;
    series: Series[];
    yFormat: FormatName;
    xFormat?: FormatName;
    /** The labels of the x ticks, by x, instead of a format. */
    xLabels?: string[];
    xLabel: string;
    xTicks?: "points";
    x?: XKind;
    unit?: number;
    more?: Snippet;
  } = $props();

  const filter = useFilter("bench");
</script>

<Figure {title} {note} {more}>
  {#if series.some((s) => filter.shown(s.id) && s.points.length)}
    <Lines
      series={series.filter((s) => filter.shown(s.id))}
      yFormat={FORMATS[yFormat]}
      xFormat={xLabels ? (v) => xLabels[v]! : xFormat && FORMATS[xFormat]}
      {xLabel}
      {xTicks}
      {x}
      {unit}
    />
  {:else}
    <p class="text-sm text-muted">No measurements for this selection.</p>
  {/if}
</Figure>
