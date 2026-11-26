<script lang="ts" generics="T extends { id: string }">
  // The same chart for each harness, side by side.
  import type { Snippet } from "svelte";
  import Logo from "../../ui/Logo.svelte";

  let {
    harnesses,
    children,
    min = "18rem",
  }: { harnesses: T[]; children: Snippet<[T]>; min?: string } = $props();
</script>

<div
  class="grid gap-x-8 gap-y-6"
  style:grid-template-columns="repeat(auto-fill, minmax(min({min}, 100%), 1fr))"
>
  {#each harnesses as h (h.id)}
    <div class="min-w-0" data-harness={h.id}>
      <div class="mb-2 text-xs font-medium">
        <Logo id={h.id} size={13} />
      </div>
      {@render children(h)}
    </div>
  {/each}
</div>
