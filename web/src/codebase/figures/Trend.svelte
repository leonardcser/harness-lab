<script lang="ts">
  // A line per harness over time, calendar or age.
  import Lines from "../../charts/Lines.svelte";
  import Figure from "../../ui/Figure.svelte";
  import Segmented from "../../ui/Segmented.svelte";
  import { useComparison } from "../comparison.svelte";
  import { compact, count, decimal, share } from "../../lib/format";
  import { toSeries, type Track } from "../model";
  import { pointLabel } from "../time";
  import { useView } from "../view.svelte";

  const formats = { compact, count, decimal, share };

  let {
    title,
    tracks,
    format,
    wide = false,
    height,
    lineCounts,
  }: {
    title: string;
    tracks: Track[];
    format: keyof typeof formats;
    wide?: boolean;
    height?: number;
    lineCounts?: Record<string, { source: number[]; tests: number[] }>;
  } = $props();
  type Metric = "total" | "source" | "tests";
  const metrics: [Metric, string][] = [
    ["total", "Total lines"],
    ["source", "Source lines"],
    ["tests", "Test lines"],
  ];
  let metric = $state<Metric>("total");
  const comparison = useComparison();
  const view = useView();
</script>

<Figure ruled {wide} {title}>
  {#if lineCounts}
    <div class="mb-4">
      <Segmented
        label="Line count"
        value={metric}
        options={metrics}
        onchange={(value) => (metric = value)}
      />
    </div>
  {/if}
  <Lines
    series={tracks
      .filter((t) => comparison.includes(t.id))
      .map((t) => {
        const y = metric === "total" ? undefined : lineCounts?.[t.id]?.[metric];
        return toSeries(y ? { ...t, y } : t, view.byAge);
      })}
    x={view.byAge ? "linear" : "time"}
    xFormat={pointLabel(view.byAge)}
    yFormat={formats[format]}
    {height}
  />
</Figure>
