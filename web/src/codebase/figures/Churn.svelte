<script lang="ts">
  // The most changed files of each harness. Static: it holds every harness,
  // and the filter hides the ones the reader chose.
  import Figure from "../../ui/Figure.svelte";
  import { colorOf } from "../../lib/harnesses";
  import Facets from "../charts/Facets.svelte";
  import Ranks from "../charts/Ranks.svelte";
  import type { Amount } from "../model";

  let { harnesses }: { harnesses: { id: string; churn: Amount[] }[] } =
    $props();
</script>

<Figure ruled wide title="Most changed files">
  <Facets {harnesses} min="15rem">
    {#snippet children(h)}
      <Ranks items={h.churn} color={colorOf(h.id)} />
    {/snippet}
  </Facets>
</Figure>
