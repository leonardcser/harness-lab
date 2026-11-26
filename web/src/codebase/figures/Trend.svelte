<script lang="ts">
  // A line per harness over time, calendar or age.
  import Lines from "../../charts/Lines.svelte";
  import Figure from "../../ui/Figure.svelte";
  import { useFilter } from "../../lib/filter.svelte";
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
  }: {
    title: string;
    tracks: Track[];
    format: keyof typeof formats;
    wide?: boolean;
    height?: number;
  } = $props();
  const filter = useFilter();
  const view = useView();
</script>

<Figure ruled {wide} {title}>
  <Lines
    series={tracks
      .filter((t) => filter.shown(t.id))
      .map((t) => toSeries(t, view.byAge))}
    x={view.byAge ? "linear" : "time"}
    xFormat={pointLabel(view.byAge)}
    yFormat={formats[format]}
    {height}
  />
</Figure>
