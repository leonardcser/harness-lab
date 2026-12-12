<script lang="ts">
  // A line per harness over time, calendar or age.
  import Lines from "../../charts/Lines.svelte";
  import Figure from "../../ui/Figure.svelte";
  import Segmented from "../../ui/Segmented.svelte";
  import { useComparison } from "../comparison.svelte";
  import { compact } from "../../lib/format";
  import { DAY } from "../model";
  import { harnesses } from "../data";
  import { pointLabel } from "../time";

  type Metric = "total" | "source" | "tests";
  const metrics: [Metric, string][] = [
    ["source", "Source"],
    ["tests", "Tests"],
    ["total", "All files"],
  ];
  let metric = $state<Metric>("source");
  let byAge = $state(false);
  const comparison = useComparison();
  const series = $derived(
    harnesses
      .filter((t) => comparison.includes(t.id))
      .map(({ id, daily }) => {
        const start = Date.parse(daily[0]!.day);
        return {
          id,
          points: daily.map((s) => ({
            x: byAge ? (Date.parse(s.day) - start) / DAY : Date.parse(s.day),
            y: s[metric],
          })),
        };
      }),
  );
</script>

<Figure
  title="Lines over time"
  note={metric === "total"
    ? "All nonblank lines, including docs, comments and generated files."
    : "Each step shows the last recorded state of the repository on a day with commits."}
>
  <div class="mb-5 flex flex-wrap justify-between gap-3">
    <Segmented
      label="Line count"
      value={metric}
      options={metrics}
      onchange={(value) => (metric = value)}
    />
    <Segmented
      label="Timeline"
      value={byAge}
      options={[
        [false, "Calendar"],
        [true, "Project age"],
      ]}
      onchange={(value) => (byAge = value)}
    />
  </div>
  {#if series.length}
    <Lines
      {series}
      stepped
      x={byAge ? "linear" : "time"}
      xFormat={pointLabel(byAge)}
      yFormat={compact}
      height={360}
    />
  {:else}
    <p class="text-sm text-muted">No data for this selection.</p>
  {/if}
</Figure>
