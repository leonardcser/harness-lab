<script lang="ts">
  // The mix of a harness's lines or commits, one bar each.
  import Stack from "../../charts/Stack.svelte";
  import Figure from "../../ui/Figure.svelte";
  import { useComparison } from "../comparison.svelte";
  import { nameOf } from "../../lib/harnesses";
  import { count } from "../../lib/format";
  import { categories, commitTypes, parts } from "../colors";
  import { amounts, fold, stackRow } from "../model";

  const palettes = { categories, commitTypes };

  let {
    title,
    kind,
    rows,
    unclassified = [],
  }: {
    title: string;
    kind: keyof typeof palettes;
    rows: { id: string; values: Record<string, number> }[];
    /** Harnesses whose commits mostly have no conventional type. */
    unclassified?: string[];
  } = $props();
  const comparison = useComparison();
  const palette = $derived(palettes[kind]);
  const informal = $derived(
    unclassified.filter((id) => comparison.includes(id)),
  );
</script>

<Figure ruled wide {title}>
  <Stack
    rows={rows
      .filter((r) => comparison.includes(r.id))
      .map((r) =>
        stackRow(
          r.id,
          fold(amounts(r.values), (l) => palette.order.includes(l)),
        ),
      )}
    parts={parts(palette)}
    format={count}
    share
  />
  {#if informal.length}
    <p class="mt-3 text-xs text-muted">
      {informal.map(nameOf).join(", ")}
      {informal.length > 1 ? "do" : "does"} not write
      <a href="https://www.conventionalcommits.org" class="underline">
        conventional commits
      </a>, so {informal.length > 1 ? "their" : "its"} commits have no type.
    </p>
  {/if}
</Figure>
