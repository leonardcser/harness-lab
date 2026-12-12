<script lang="ts">
  // The timers that wake an idle agent, for the agents that the reader shows.
  import type { Snippet } from "svelte";
  import Beats from "../charts/Beats.svelte";
  import type { IdleRow } from "../splits";
  import { useFilter } from "../../lib/filter.svelte";
  import Figure from "../../ui/Figure.svelte";

  let {
    title,
    note,
    rows,
    timers,
    more,
  }: {
    title: string;
    note: string;
    rows: IdleRow[];
    timers: Record<string, { ms: number; label: string }[]>;
    more?: Snippet;
  } = $props();

  const filter = useFilter("bench");
</script>

<Figure {title} {note} {more}>
  {#if rows.some((r) => filter.shown(r.id))}
    <Beats rows={rows.filter((r) => filter.shown(r.id))} {timers} />
  {:else}
    <p class="text-sm text-muted">No measurements for this selection.</p>
  {/if}
</Figure>
