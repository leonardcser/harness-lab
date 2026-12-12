<script lang="ts">
  // A figure of one bar per agent, split into parts.
  import type { Snippet } from "svelte";
  import Stack from "../../charts/Stack.svelte";
  import { INSTALL_PARTS, MEMORY_PARTS, SESSION_PARTS } from "../splits";
  import { useFilter } from "../../lib/filter.svelte";
  import type { StackRow } from "../../lib/stack";
  import { bytes } from "../../lib/format";
  import Figure from "../../ui/Figure.svelte";

  const PARTS = {
    install: INSTALL_PARTS,
    memory: MEMORY_PARTS,
    session: SESSION_PARTS,
  };

  let {
    title,
    note,
    rows,
    parts,
    mark,
    more,
  }: {
    title: string;
    note: string;
    rows: StackRow[];
    parts: keyof typeof PARTS;
    /** A reference value, drawn as a line across the bars. */
    mark?: { value: number; label: string };
    more?: Snippet;
  } = $props();

  const filter = useFilter("bench");
</script>

<Figure {title} {note} {more}>
  {#if rows.some((r) => filter.shown(r.id))}
    <Stack
      rows={rows.filter((r) => filter.shown(r.id))}
      parts={PARTS[parts]}
      format={bytes}
      {mark}
    />
  {:else}
    <p class="row-span-2 text-sm text-muted">
      No measurements for this selection.
    </p>
  {/if}
</Figure>
