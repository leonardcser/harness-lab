<script lang="ts">
  import { scaleLinear } from "d3-scale";
  import Dots from "../charts/Dots.svelte";
  import type { Row } from "../data";
  import { FORMATS } from "../units";
  import { decimal } from "../../lib/format";
  import { useFilter } from "../../lib/filter.svelte";
  import Figure from "../../ui/Figure.svelte";

  let {
    title,
    note,
    series,
    unit,
    ranges = false,
  }: {
    ranges?: boolean;
    title: string;
    note?: string;
    series: { label: string; rows: Row[] }[];
    unit: "bytes" | "seconds";
  } = $props();

  const filter = useFilter("bench");
  // Each series is ranked by median. Append any harnesses missing from the first.
  const shown = $derived.by(() => {
    const columns = series.map(
      (s) => new Map(s.rows.map((r) => [r.id, r.stat])),
    );
    const ids = new Set(columns.flatMap((column) => [...column.keys()]));
    return [...ids]
      .filter((id) => filter.shown(id))
      .map((id) => ({ id, values: columns.map((column) => column.get(id)) }));
  });
  const divisor = $derived(unit === "bytes" ? 2 ** 20 : 0.001);
  const top = $derived(
    Math.max(
      1,
      ...shown.flatMap((r) =>
        r.values.map((stat) =>
          stat ? (ranges ? stat.max : stat.median) / divisor : 0,
        ),
      ),
    ),
  );
  const x = $derived(scaleLinear().domain([0, top]).nice(4).range([0, 100]));
</script>

<Figure {title} {note}>
  {#if shown.length}
    <Dots
      rows={shown}
      {ranges}
      labels={series.map((s) => s.label)}
      scale={(value) => x(value / divisor)}
      ticks={x.ticks(4).map((tick) => tick * divisor)}
      tickLabel={(value) => decimal(value / divisor)}
      format={FORMATS[unit]}
      unit={unit === "bytes" ? "MiB" : "ms"}
    />
  {:else}
    <p class="row-span-2 text-sm text-muted">
      No measurements for this selection.
    </p>
  {/if}
</Figure>
