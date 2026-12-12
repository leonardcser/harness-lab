<script lang="ts">
  import Stack from "../../charts/Stack.svelte";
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
    <Stack
      rows={sorted.filter((r) => filter.shown(r.id))}
      parts={TASK_PARTS}
      format={seconds}
    >
      {#snippet legend()}
        <div
          class="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs"
          role="group"
          aria-label="Sort CPU time by"
        >
          {#each [...TASK_PARTS, { id: TOTAL, label: "Total", color: "" }] as part}
            <button
              class={[
                "flex items-center gap-1.5 hover:text-fg",
                part.id === TOTAL && "ml-auto",
                by === part.id ? "font-medium" : "text-muted",
              ]}
              aria-pressed={by === part.id}
              onclick={() => (by = part.id)}
            >
              {#if part.color}<i class="size-2.5" style:background={part.color}
                ></i>{/if}
              {part.label}{#if by === part.id}<span aria-hidden="true">
                  ↑
                </span>{/if}
            </button>
          {/each}
        </div>
      {/snippet}
    </Stack>
  {:else}
    <p class="text-sm text-muted">No measurements for this selection.</p>
  {/if}
  {#snippet more()}<Why {topic} rows={sorted} />{/snippet}
</Figure>
