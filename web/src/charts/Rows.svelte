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
    legend,
    head,
    foot,
    end,
    keyboard = false,
  }: {
    keyboard?: boolean;
    rows: R[];
    /** Grid columns after the logo. */
    columns?: string;
    label: (row: R) => string;
    cells: Snippet<[R]>;
    /** The hovered row, and the `data-part` of the hovered element. */
    tip: Snippet<[R, string | null]>;
    legend?: Snippet;
    head?: Snippet;
    foot?: Snippet;
    /**
     * On phones, the logo takes its own line, which ends with this, and the
     * cells get the full width below it.
     */
    end?: Snippet<[R]>;
  } = $props();

  const grid = $derived([
    "grid gap-x-2 text-sm sm:grid-cols-[8.5rem_var(--columns)] sm:gap-x-3",
    end ? "grid-cols-[var(--columns)]" : "grid-cols-[6.5rem_var(--columns)]",
  ]);
  let box = $state<HTMLDivElement>();
  let hover = $state<{
    row: R;
    part: string | null;
    x: number;
    y: number;
    touch: boolean;
  } | null>(null);

  function inspect(row: R, element: Element) {
    if (!box) return;
    const bounds = element.getBoundingClientRect();
    hover = {
      row,
      part: null,
      x: bounds.width / 2,
      y: bounds.top - box.getBoundingClientRect().top + bounds.height / 2,
      touch: true,
    };
  }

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

{#if legend || head}
  <div class={grid} style:--columns={columns}>
    {#if legend}<div class="col-span-full">{@render legend()}</div>{/if}
    {#if head}{@render line(head)}{/if}
  </div>
{/if}
<div
  bind:this={box}
  class={["relative", grid]}
  style:--columns={columns}
  {@attach scrub(probe, () => (hover = null))}
>
  {#each rows as row (row.id)}
    <svelte:element
      this={keyboard ? "button" : "div"}
      class={[
        "col-span-full grid grid-cols-subgrid text-left transition-opacity",
        hover && hover.row.id !== row.id && "opacity-35",
      ]}
      role={keyboard ? undefined : "img"}
      type={keyboard ? "button" : undefined}
      onfocus={(event: FocusEvent) => {
        const el = event.currentTarget;
        if (el instanceof Element && el.matches(":focus-visible"))
          inspect(row, el);
      }}
      onclick={keyboard
        ? (event: MouseEvent) => {
            if (event.currentTarget instanceof Element)
              inspect(row, event.currentTarget);
          }
        : undefined}
      onblur={() => (hover = null)}
      onkeydown={(event: KeyboardEvent) => {
        if (event.key === "Escape") hover = null;
      }}
      aria-label={label(row)}
      data-row={row.id}
    >
      <div
        class={[
          "flex items-center justify-between self-center sm:h-8",
          end ? "h-7" : "h-8",
        ]}
      >
        <Logo id={row.id} />
        {#if end}<div class="sm:hidden">{@render end(row)}</div>{/if}
      </div>
      {@render cells(row)}
    </svelte:element>
  {/each}
  {#if foot}{@render line(foot)}{/if}
  {#if hover}
    <Tip x={hover.x} y={hover.y} above={hover.touch}>
      {@render tip(hover.row, hover.part)}
    </Tip>
  {/if}
</div>
