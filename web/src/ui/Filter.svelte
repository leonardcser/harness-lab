<script lang="ts">
  // The menu that picks the harnesses every study shows.
  import { untrack } from "svelte";
  import { Icon } from "svelte-icons-pack";
  import { BsFunnel } from "svelte-icons-pack/bs";
  import { useFilter, type FilterScope } from "../lib/filter.svelte";
  import Logo from "./Logo.svelte";

  let { scope = "site" }: { scope?: FilterScope } = $props();
  const filter = untrack(() => useFilter(scope));
  const shown = filter.shown;
  let open = $state(false);
  let box = $state<HTMLDivElement>();
  const action =
    "flex-1 whitespace-nowrap px-2.5 py-1.5 text-left text-muted hover:bg-soft hover:text-fg disabled:pointer-events-none disabled:opacity-40";

  function outside(event: PointerEvent) {
    if (open && !box?.contains(event.target as Node)) open = false;
  }
</script>

<svelte:window
  onpointerdown={outside}
  onkeydown={(e) => e.key === "Escape" && (open = false)}
/>

<div class="sm:relative" bind:this={box}>
  <button
    onclick={() => (open = !open)}
    class="flex items-center gap-2 p-2 text-sm text-muted transition-colors hover:text-fg [html[data-hide]_&]:text-fg"
    aria-expanded={open}
    aria-haspopup="true"
  >
    <Icon src={BsFunnel} size={14} />
    <!-- The label follows the marks on <html>, so it is right before this
         island hydrates. -->
    <span class="max-sm:sr-only [html[data-hide]_&]:hidden">All harnesses</span>
    <span
      class="hidden whitespace-nowrap tabular-nums after:content-(--harness-count) [html[data-hide]_&]:inline"
    ></span>
  </button>
  {#if open}
    <div
      class="absolute top-14 right-4 z-40 mt-2 flex max-h-[min(24rem,65dvh)] w-56 flex-col border border-line bg-bg text-xs sm:top-full sm:right-0"
      role="group"
      aria-label="Harnesses to show"
    >
      <div class="min-h-0 overflow-y-auto">
        {#each filter.ids as id (id)}
          <label
            class="flex cursor-pointer items-center gap-2.5 px-2.5 py-1.5 hover:bg-soft"
          >
            <input
              type="checkbox"
              class="check"
              checked={shown(id)}
              onchange={() => filter.toggle(id)}
            />
            <Logo {id} />
          </label>
        {/each}
      </div>
      <div class="flex shrink-0 border-t border-line">
        <button
          onclick={() => filter.setAll(true)}
          disabled={!filter.hidden.length}
          class={action}
        >
          Select all
        </button>
        <button
          onclick={() => filter.setAll(false)}
          disabled={filter.hidden.length === filter.ids.length}
          class={[action, "border-l border-line"]}
        >
          Clear all
        </button>
        <button
          onclick={filter.reset}
          disabled={filter.isDefault}
          class={[action, "border-l border-line"]}
        >
          Reset
        </button>
      </div>
    </div>
  {/if}
</div>
