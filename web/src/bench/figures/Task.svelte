<script lang="ts">
  // The CPU time of the coding task by part, which a click on a column
  // sorts, with the causes in the same order.
  import Columns from "../charts/Columns.svelte";
  import Why from "../Why.svelte";
  import type { Topic } from "../findings";
  import { TASK_PARTS } from "../splits";
  import { useFilter } from "../../lib/filter.svelte";
  import { sortStack, TOTAL, type StackRow } from "../../lib/stack";
  import { seconds } from "../../lib/format";
  import Figure from "../../ui/Figure.svelte";

  let {
    title,
    note,
    rows,
    topic,
  }: { title: string; note: string; rows: StackRow[]; topic: Topic } = $props();

  const filter = useFilter("bench");
  let by = $state(TOTAL);
  const sorted = $derived(sortStack(rows, by));
</script>

<Figure {title} {note}>
  {#if sorted.some((r) => filter.shown(r.id))}
    <Columns
      rows={sorted.filter((r) => filter.shown(r.id))}
      parts={TASK_PARTS}
      format={seconds}
      {by}
      onsort={(part) => (by = part)}
    />
  {:else}
    <p class="text-sm text-muted">No measurements for this selection.</p>
  {/if}
  {#snippet more()}<Why {topic} rows={sorted} />{/snippet}
</Figure>
