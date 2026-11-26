<script lang="ts">
  // The timeline of every page, and the smoothing of weekly activity, in the
  // toolbar of the layout.
  import Segmented from "../../ui/Segmented.svelte";
  import { SMOOTHING } from "../view";
  import { setView, useView } from "../view.svelte";

  let { smoothing = false }: { smoothing?: boolean } = $props();
  const view = useView();
</script>

<div class="flex items-center gap-x-6 sm:gap-x-8">
  {#if smoothing}
    <Segmented
      label="Smoothing"
      value={view.smooth}
      onchange={(smooth) => setView({ smooth })}
      options={SMOOTHING.map((d) => [d as number, d ? `${d}d` : "Raw"])}
    />
  {/if}
  <Segmented
    label="Timeline"
    value={view.byAge}
    onchange={(byAge) => setView({ byAge })}
    options={[
      [false, "Calendar"],
      [true, "Age"],
    ]}
  />
</div>
