<script lang="ts">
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
  }: {
    title: string;
    note?: string;
    rows: Row[];
    unit: FormatName;
  } = $props();

  const filter = useFilter("bench");
  const shown = (r: Row) => filter.shown(r.id);
</script>

<Figure {title} {note}>
  {#if rows.some(shown)}
    <Bars rows={rows.filter(shown)} format={FORMATS[unit]} />
  {:else}
    <p class="row-span-2 text-sm text-muted">
      No measurements for this selection.
    </p>
  {/if}
</Figure>
