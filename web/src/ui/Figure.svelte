<script lang="ts">
  // A chart with its title, and a note and more to read under it. Its legends
  // and charts share a focus.
  import type { Snippet } from "svelte";
  import { provideFocus } from "../lib/focus.svelte";

  let {
    title,
    note = "",
    wide = false,
    ruled = false,
    children,
    more,
  }: {
    title: string;
    note?: string;
    /** Both columns of a two-column grid. */
    wide?: boolean;
    /** A rule above the title, to part figures in a grid. */
    ruled?: boolean;
    children: Snippet;
    /** More to read after the note, such as the causes behind the chart. */
    more?: Snippet;
  } = $props();
  provideFocus();
</script>

<figure
  class={[
    "min-w-0",
    wide && "lg:col-span-2",
    ruled && "border-t border-line pt-4",
  ]}
>
  <h3 class={["text-sm font-medium", ruled ? "mb-4" : "mb-3"]}>{title}</h3>
  {@render children()}
  {#if note}<figcaption
      class="mt-3 text-[13px] leading-relaxed text-muted sm:text-xs"
    >
      {note}
    </figcaption>{/if}
  {@render more?.()}
</figure>
