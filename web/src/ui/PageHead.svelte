<script lang="ts">
  import type { Snippet } from "svelte";
  import Mark from "./Mark.svelte";
  import { sectionOf, type SectionId } from "../lib/route";

  let {
    section,
    children,
    facts,
  }: {
    section: SectionId;
    children: Snippet;
    facts?: Snippet;
  } = $props();

  const { title, question } = $derived(sectionOf(section));
  const hasSubnav = $derived(section !== "harnesses");
</script>

<div class="mb-12 max-w-3xl">
  <!-- On narrow screens, study subnavigation already names the section. -->
  <p
    class={[
      "flex items-center gap-2 text-sm font-medium text-muted",
      hasSubnav && "max-md:hidden",
    ]}
  >
    <Mark of={section} />{title}
  </p>
  <h1
    class={[
      "text-3xl font-semibold tracking-tight",
      hasSubnav ? "md:mt-3" : "mt-3",
    ]}
  >
    {question}
  </h1>
  <p class="mt-4 leading-relaxed text-muted">{@render children()}</p>
  {#if facts}
    <div
      class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-faint [&>span]:whitespace-nowrap"
    >
      {@render facts()}
    </div>
  {/if}
</div>
