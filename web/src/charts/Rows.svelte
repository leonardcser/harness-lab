<script lang="ts" generics="R extends { id: string }">
  // One row per harness: its logo, then the chart's cells. Hover dims the
  // other rows and shows a tooltip. Head and foot rows align with the cells.
  import type { Snippet } from "svelte";
  import Logo from "../ui/Logo.svelte";
  import Tip from "../ui/Tip.svelte";
  import { scrub, type Probe } from "../lib/scrub";

  let {
    rows,
    columns = "minmax(0,1fr)",
    label,
    cells,
    tip,
    head,
    foot,
    end,
  }: {
    rows: R[];
    /** Grid columns after the logo. */
    columns?: string;
    label: (row: R) => string;
    cells: Snippet<[R]>;
    /** The hovered row, and the `data-part` of the hovered element. */
    tip: Snippet<[R, string | null]>;
    head?: Snippet;
    foot?: Snippet;
    /**
     * On phones, the logo takes its own line, which ends with this, and the
     * cells get the full width below it.
     */
    end?: Snippet<[R]>;
  } = $props();

  let box = $state<HTMLDivElement>();
  let hover = $state<{
    row: R;
    part: string | null;
    x: number;
    y: number;
    touch: boolean;
  } | null>(null);

  function probe({ x, y, target, touch }: Probe) {
    const id = target?.closest<HTMLElement>("[data-row]")?.dataset.row;
    const row = rows.find((r) => r.id === id);
    if (!box || !row) return void (touch || (hover = null));
    hover = {
      row,
      part: target?.closest<HTMLElement>("[data-part]")?.dataset.part ?? null,
      x,
      y,
      touch,
    };
  }
</script>

{#snippet line(content: Snippet)}
  <div class="col-span-full grid grid-cols-subgrid">
    <div></div>
    {@render content()}
  </div>
{/snippet}

<div
  bind:this={box}
  class={[
    "relative grid gap-x-2 text-sm sm:grid-cols-[8.5rem_var(--columns)] sm:gap-x-3",
    end ? "grid-cols-[var(--columns)]" : "grid-cols-[6.5rem_var(--columns)]",
  ]}
  style:--columns={columns}
  {@attach scrub(probe, () => (hover = null))}
>
  {#if head}{@render line(head)}{/if}
  {#each rows as row (row.id)}
    <div
      class={[
        "col-span-full grid grid-cols-subgrid transition-opacity",
        hover && hover.row.id !== row.id && "opacity-35",
      ]}
      role="img"
      aria-label={label(row)}
      data-row={row.id}
    >
      <div
        class={[
          "flex items-center justify-between sm:h-8",
          end ? "h-7" : "h-8",
        ]}
      >
        <Logo id={row.id} />
        {#if end}<div class="sm:hidden">{@render end(row)}</div>{/if}
      </div>
      {@render cells(row)}
    </div>
  {/each}
  {#if foot}{@render line(foot)}{/if}
  {#if hover}
    <Tip x={hover.x} y={hover.y} above={hover.touch}>
      {@render tip(hover.row, hover.part)}
    </Tip>
  {/if}
</div>
