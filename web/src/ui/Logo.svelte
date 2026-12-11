<script lang="ts">
  import { Icon } from "svelte-icons-pack";
  import { FiArrowUpRight } from "svelte-icons-pack/fi";
  import { harnessOf, nameOf } from "../lib/harnesses";

  let {
    id,
    name = true,
    size = 16,
    repository = false,
    showArrow = false,
  }: {
    id: string;
    name?: boolean;
    size?: number;
    repository?: boolean;
    showArrow?: boolean;
  } = $props();

  const href = $derived(repository ? harnessOf(id)?.repo : undefined);
</script>

<svelte:element
  this={href ? "a" : "span"}
  {href}
  aria-label={href && !name ? nameOf(id) : undefined}
  class={[
    "group/logo inline-flex max-w-full min-w-0 items-center gap-2 whitespace-nowrap",
    href && "min-h-6",
  ]}
>
  <svg class="shrink-0 text-fg" width={size} height={size} aria-hidden="true">
    <use href="#logo-{id}" />
  </svg>
  {#if name}
    <span class="inline-flex min-w-0 items-center gap-0.5">
      <span
        class={[
          "truncate",
          href &&
            "decoration-faint underline-offset-2 group-hover/logo:underline group-focus-visible/logo:underline",
        ]}
        title={nameOf(id)}
      >
        {nameOf(id)}
      </span>
      {#if href && showArrow}
        <span class="shrink-0 text-faint" aria-hidden="true">
          <Icon src={FiArrowUpRight} size="12" />
        </span>
      {/if}
    </span>
  {/if}
</svelte:element>
