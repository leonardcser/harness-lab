<script lang="ts">
  // Lines by age of their last change over time, one area chart per harness.
  import Figure from "../../ui/Figure.svelte";
  import Legend from "../../ui/Legend.svelte";
  import Area from "../charts/Area.svelte";
  import Facets from "../charts/Facets.svelte";
  import { ages } from "../colors";
  import type { Dated, Details } from "../model";

  let { harnesses }: { harnesses: { id: string; ages: Details["ages"] }[] } =
    $props();

  /** Lines per age band and sample. */
  const rows = (h: { ages: Details["ages"] }): Dated[] =>
    h.ages.flatMap(({ day, ages }) =>
      Object.entries(ages).map(([label, value]) => ({ day, label, value })),
    );
  /** Oldest at the bottom, as the ground the newer lines stand on. */
  const stacked = ages.order.toReversed();
</script>

<Figure ruled wide title="Age of surviving lines">
  <Legend
    items={ages.order.map((label) => ({ label, color: ages.color(label) }))}
  />
  <Facets {harnesses} min="26rem">
    {#snippet children(h)}
      <Area rows={rows(h)} order={stacked} color={ages.color} />
    {/snippet}
  </Facets>
</Figure>
