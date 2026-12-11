<script lang="ts">
  // The code of each harness by folder, as a treemap.
  import Figure from "../../ui/Figure.svelte";
  import Legend from "../../ui/Legend.svelte";
  import { useComparison } from "../comparison.svelte";
  import Facets from "../charts/Facets.svelte";
  import Treemap from "../charts/Treemap.svelte";
  import { leadingLanguages, type LanguageStats } from "../colors";
  import { treeLanguages, type TreeNode } from "../model";

  let {
    harnesses,
  }: { harnesses: { id: string; tree: TreeNode[]; stats: LanguageStats }[] } =
    $props();
  const comparison = useComparison();
  const shown = $derived(harnesses.filter((h) => comparison.includes(h.id)));
  const langs = $derived(leadingLanguages(shown.map((h) => h.stats)));
  /** The languages in the trees shown, in the order of the palette. */
  const present = $derived.by(() => {
    const used = new Set(
      shown.flatMap((h) =>
        treeLanguages(h.tree).map((l) => langs.fold(l.label)),
      ),
    );
    return langs.order.filter((l) => used.has(l));
  });
</script>

<Figure ruled wide title="Code by folder">
  <Legend
    items={present.map((label) => ({ label, color: langs.color(label) }))}
  />
  <Facets {harnesses} min="28rem">
    {#snippet children(h)}
      <Treemap tree={h.tree} fold={langs.fold} color={langs.color} />
    {/snippet}
  </Facets>
</Figure>
