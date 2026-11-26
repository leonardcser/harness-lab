<script lang="ts">
  // Weekly activity per harness, smoothed by the reader's window.
  import Lines from "../../charts/Lines.svelte";
  import Figure from "../../ui/Figure.svelte";
  import { useFilter } from "../../lib/filter.svelte";
  import { compact, decimal } from "../../lib/format";
  import { smooth, toSeries, type Track } from "../model";
  import { pointLabel } from "../time";
  import { useView } from "../view.svelte";

  const formats = { compact, decimal };

  let {
    title,
    tracks,
    format,
  }: {
    title: string;
    tracks: Track[];
    format: keyof typeof formats;
  } = $props();
  const filter = useFilter();
  const view = useView();
</script>

<Figure ruled {title}>
  <Lines
    series={tracks
      .filter((t) => filter.shown(t.id))
      .map((t) => {
        const s = toSeries(t, view.byAge);
        return { ...s, points: smooth(s.points, view.smooth, view.byAge) };
      })}
    x={view.byAge ? "linear" : "time"}
    xFormat={pointLabel(view.byAge)}
    yFormat={formats[format]}
    smoothed={view.smooth > 0}
  />
</Figure>
