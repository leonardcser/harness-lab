<script lang="ts">
  import { scaleLog } from "d3-scale";
  import { useFilter } from "../../lib/filter.svelte";
  import { seconds } from "../../lib/format";
  import Figure from "../../ui/Figure.svelte";
  import Dumbbell from "../charts/Dumbbell.svelte";
  import type { Row } from "../data";

  type Timings = { warm: Row[]; cold: Row[] };
  let { headless, tui }: { headless: Timings; tui: Timings } = $props();
  const filter = useFilter("bench");
  function pairs(times: Timings) {
    const cold = new Map(times.cold.map((r) => [r.id, r.stat]));
    return times.warm
      .filter((r) => filter.shown(r.id))
      .map(({ id, stat }) => ({ id, primary: stat, secondary: cold.get(id) }));
  }
  const ticks = [0.001, 0.01, 0.1, 1, 10];
  // Keep both plots on the same scale across filters and start modes.
  const domain = $derived([
    ...ticks,
    ...[headless, tui].flatMap((t) =>
      [...t.warm, ...t.cold].map((r) => r.stat.median),
    ),
  ]);
  const x = $derived(
    scaleLog()
      .domain([Math.min(...domain), Math.max(...domain)])
      .range([0, 100]),
  );
</script>

{#snippet plot(title: string, note: string, times: Timings)}
  {@const rows = pairs(times)}
  <Figure {title} {note}>
    {#if rows.length}
      <Dumbbell
        {rows}
        labels={["Warm start", "Cold start"]}
        scale={x}
        {ticks}
        tickLabel={(tick) => (tick < 1 ? `${tick * 1000} ms` : `${tick} s`)}
        format={seconds}
        unit="Log scale"
      />
    {:else}
      <p class="row-span-2 text-sm text-muted">
        No measurements for this selection.
      </p>
    {/if}
  </Figure>
{/snippet}

<div class="bar-pairs">
  {@render plot(
    "Headless startup",
    "Time to the first model request.",
    headless,
  )}
  {@render plot("TUI startup", "Time until a typed key appears.", tui)}
</div>
