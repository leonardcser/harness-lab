<script lang="ts">
  // Lines by language over time, one area chart per harness.
  import Figure from "../../ui/Figure.svelte";
  import Legend from "../../ui/Legend.svelte";
  import { useFilter } from "../../lib/filter.svelte";
  import Area from "../charts/Area.svelte";
  import Facets from "../charts/Facets.svelte";
  import { leadingLanguages, languageStats } from "../colors";
  import { languageRows, type Details } from "../model";

  let {
    harnesses,
  }: { harnesses: { id: string; languages: Details["languages"] }[] } =
    $props();
  const filter = useFilter();
  const stats = $derived(harnesses.map((h) => languageStats(h.languages)));
  const langs = $derived(
    leadingLanguages(stats.filter((_, i) => filter.shown(harnesses[i]!.id))),
  );
</script>

<Figure ruled wide title="Lines by language over time">
  <Legend
    items={langs.order.map((label) => ({ label, color: langs.color(label) }))}
  />
  <Facets {harnesses} min="26rem">
    {#snippet children(h)}
      <Area
        rows={languageRows(h.languages)}
        order={langs.order}
        color={langs.color}
      />
    {/snippet}
  </Facets>
</Figure>
