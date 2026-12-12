<script lang="ts">
  import Stack from "../../charts/Stack.svelte";
  import Figure from "../../ui/Figure.svelte";
  import Segmented from "../../ui/Segmented.svelte";
  import { compact, decimal } from "../../lib/format";
  import { useComparison } from "../comparison.svelte";
  import type { Chart } from "../model";

  let { title, charts }: { title: string; charts: Chart[] } = $props();
  const comparison = useComparison();
  let index = $state(0);
  const chart = $derived(charts[index]!);
  const rows = $derived(
    chart.rows.filter((row) => comparison.includes(row.id)),
  );
</script>

<Figure {title} note={chart.note}>
  {#if charts.length > 1}
    <div class="mb-4">
      <Segmented
        label={title}
        options={charts.map((c, i) => [i, c.label])}
        value={index}
        onchange={(value) => (index = value)}
      />
    </div>
  {/if}
  {#if rows.length}
    <Stack
      {rows}
      parts={chart.parts}
      share={chart.share}
      format={chart.decimal ? decimal : compact}
    />
  {:else}
    <p class="text-sm text-muted">No data for this selection.</p>
  {/if}
</Figure>
