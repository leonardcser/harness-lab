<script lang="ts">
  // The menu that picks the harnesses every study shows.
  import { Icon } from "svelte-icons-pack";
  import { BsFunnel } from "svelte-icons-pack/bs";
  import { showAll, toggle, useFilter } from "../lib/filter.svelte";
  import { IDS } from "../lib/harnesses";
  import Logo from "./Logo.svelte";

  const filter = useFilter();
  const shown = filter.shown;
  let open = $state(false);
  let box = $state<HTMLDivElement>();
  const count = $derived(IDS.filter(shown).length);

  function outside(event: PointerEvent) {
    if (open && !box?.contains(event.target as Node)) open = false;
  }
</script>

<svelte:window
  onpointerdown={outside}
  onkeydown={(e) => e.key === "Escape" && (open = false)}
/>

<div class="relative" bind:this={box}>
  <button
    onclick={() => (open = !open)}
    class="flex items-center gap-2 p-2 text-sm text-muted transition-colors hover:text-fg [html[data-hide]_&]:text-fg"
    aria-expanded={open}
    aria-haspopup="true"
  >
    <Icon src={BsFunnel} size={14} />
    <!-- The label follows the marks on <html>, so it is right before this
         island hydrates. -->
    <span class="max-sm:sr-only [html[data-hide]_&]:hidden">All agents</span>
    <span
      class="hidden tabular-nums after:content-(--agents) [html[data-hide]_&]:inline"
    ></span>
  </button>
  {#if open}
    <div
      class="absolute top-full right-0 z-40 mt-2 w-48 border border-line bg-bg text-xs"
      role="group"
      aria-label="Agents to show"
    >
      {#each IDS as id (id)}
        <label
          class="flex cursor-pointer items-center gap-2.5 px-2.5 py-1.5 hover:bg-soft"
        >
          <input
            type="checkbox"
            class="check"
            checked={shown(id)}
            disabled={shown(id) && count === 1}
            onchange={() => toggle(id)}
          />
          <Logo {id} />
        </label>
      {/each}
      <div class="border-t border-line">
        <button
          onclick={showAll}
          disabled={!filter.hidden.length}
          class="w-full px-2.5 py-1.5 text-left text-muted hover:bg-soft hover:text-fg disabled:pointer-events-none disabled:opacity-40"
        >
          Show all
        </button>
      </div>
    </div>
  {/if}
</div>
