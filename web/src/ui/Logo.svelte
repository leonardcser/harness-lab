<script lang="ts">
  // A harness's mark, then its name unless `name` is false. With `href`, the
  // whole is a link that shows as one only on hover. The mark comes from the
  // sprite in the page's layout.
  import { nameOf } from "../lib/harnesses";

  let {
    id,
    name = true,
    size = 16,
    href,
  }: { id: string; name?: boolean; size?: number; href?: string } = $props();
</script>

<svelte:element
  this={href ? "a" : "span"}
  {href}
  class="group/logo inline-flex max-w-full min-w-0 items-center gap-2 whitespace-nowrap"
>
  <svg class="shrink-0 text-fg" width={size} height={size} aria-hidden="true">
    <use href="#logo-{id}" />
  </svg>
  {#if name}<span
      class={[
        "truncate",
        href &&
          "decoration-faint underline-offset-2 group-hover/logo:underline",
      ]}
      title={nameOf(id)}
    >
      {nameOf(id)}
    </span>{/if}
</svelte:element>
