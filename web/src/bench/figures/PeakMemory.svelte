<script lang="ts">
  import { scaleLinear } from "d3-scale";
  import Dumbbell from "../charts/Dumbbell.svelte";
  import { useFilter } from "../../lib/filter.svelte";
  import { decimal } from "../../lib/format";
  import Figure from "../../ui/Figure.svelte";
  import type { PeakMemoryRow } from "../splits";

  let { rows }: { rows: PeakMemoryRow[] } = $props();
  const filter = useFilter("bench");
  const shown = $derived(rows.filter((row) => filter.shown(row.id)));
  const mib = (bytes: number) => bytes / 2 ** 20;
  const value = (bytes: number) => `${decimal(mib(bytes))} MiB`;
  const signed = new Intl.NumberFormat("en", {
    signDisplay: "exceptZero",
    maximumFractionDigits: 1,
  });
  const difference = (row: PeakMemoryRow) =>
    `${signed.format(mib(row.tui.median - row.headless.median))} MiB`;
  const x = $derived(
    scaleLinear()
      .domain([
        0,
        Math.max(
          1,
          ...rows.map((r) => mib(Math.max(r.headless.median, r.tui.median))),
        ),
      ])
      .nice(4)
      .range([0, 100]),
  );
  const ticks = $derived(x.ticks(4));
</script>

<Figure title="Peak container memory" note="Includes file cache.">
  {#if shown.length}
    <Dumbbell
      rows={shown.map((row) => ({
        id: row.id,
        primary: row.tui,
        secondary: row.headless,
        difference: difference(row),
      }))}
      labels={["TUI", "Headless"]}
      scale={(bytes) => x(mib(bytes))}
      ticks={ticks.map((tick) => tick * 2 ** 20)}
      tickLabel={(bytes) => decimal(mib(bytes))}
      format={value}
      unit="MiB"
    />
  {:else}
    <p class="row-span-2 text-sm text-muted">
      No measurements for this selection.
    </p>
  {/if}
</Figure>
