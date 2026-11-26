<script lang="ts">
  // Lines of code added and deleted per week, one chart per harness.
  import Figure from "../../ui/Figure.svelte";
  import Facets from "../charts/Facets.svelte";
  import Mirror from "../charts/Mirror.svelte";
  import type { Week } from "../model";

  let { harnesses }: { harnesses: { id: string; weekly: Week[] }[] } = $props();
</script>

<Figure ruled wide title="Lines of code added and deleted per week">
  <Facets {harnesses} min="26rem">
    {#snippet children(h)}
      <Mirror weeks={h.weekly} />
    {/snippet}
  </Facets>
</Figure>
