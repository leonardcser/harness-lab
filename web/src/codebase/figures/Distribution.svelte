<script lang="ts">
  // The share of a harness's items in each bucket of a scale.
  import Lines from "../../charts/Lines.svelte";
  import Figure from "../../ui/Figure.svelte";
  import { useFilter } from "../../lib/filter.svelte";
  import { bucket, bucketRange, hour, share } from "../../lib/format";
  import type { Series } from "../model";

  let {
    title,
    series,
    scale,
    wide = false,
  }: {
    title: string;
    series: Series[];
    /** Power-of-two buckets of lines, or hours of the day. */
    scale: "lines" | "hours";
    wide?: boolean;
  } = $props();
  const filter = useFilter();
</script>

<Figure ruled {wide} {title}>
  <Lines
    series={series.filter((s) => filter.shown(s.id))}
    xFormat={scale === "lines" ? bucket : hour}
    tipFormat={scale === "lines" ? (k) => `${bucketRange(k)} lines` : undefined}
    xTicks={scale === "lines"
      ? [0, 4, 8, 12, 16, 20]
      : [0, 3, 6, 9, 12, 15, 18, 21]}
    yFormat={share}
    latest={false}
  />
</Figure>
