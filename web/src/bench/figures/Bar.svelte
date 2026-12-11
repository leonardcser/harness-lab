<script lang="ts">
  // A figure of one bar per agent, for the agents that the reader shows.
  import type { Snippet } from "svelte";
  import Bars from "../charts/Bars.svelte";
  import type { Row } from "../data";
  import { FORMATS, type FormatName } from "../units";
  import { useFilter } from "../../lib/filter.svelte";
  import Figure from "../../ui/Figure.svelte";

  let {
    title,
    note,
    rows,
    unit,
    first = [],
    zones = [],
    aligned = false,
    more,
  }: {
    title: string;
    note: string;
    rows: Row[];
    unit: FormatName;
    /** The same measure at the first launch. */
    first?: Row[];
    zones?: { from: number; label: string }[];
    /** Side by side with a chart that has a legend and a header, the rows
     * start lower than here. This chart leaves the room above its rows. */
    aligned?: boolean;
    more?: Snippet;
  } = $props();

  const filter = useFilter("bench");
  const shown = (r: Row) => filter.shown(r.id);
</script>

<Figure {title} {note} {more}>
  <div class={[aligned && "xl:pt-12"]}>
    <Bars
      rows={rows.filter(shown)}
      first={first.filter(shown)}
      format={FORMATS[unit]}
      {zones}
    />
  </div>
</Figure>
