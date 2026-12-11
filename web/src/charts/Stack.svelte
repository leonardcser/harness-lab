<script lang="ts">
  // One bar per harness, split into parts in the order of the legend. Bars are
  // to scale, or with `share`, each the full width so that they compare the
  // mix. Hover a part for its value; hover a legend entry to bring its part
  // out in every bar.
  import Legend from "../ui/Legend.svelte";
  import { span } from "../lib/chart";
  import { DIM, useFocus } from "../lib/focus.svelte";
  import { nameOf } from "../lib/harnesses";
  import { stackValue, type Part, type StackRow } from "../lib/stack";
  import Rows from "./Rows.svelte";

  let {
    rows,
    parts,
    format,
    share = false,
    mark,
  }: {
    rows: StackRow[];
    parts: Part[];
    format: (v: number) => string;
    share?: boolean;
    /** A reference value, drawn as a line across the bars. */
    mark?: { value: number; label: string };
  } = $props();

  const focus = useFocus();
  const total = (row: StackRow) => stackValue(row);
  const drawn = $derived(
    rows.map((row) => ({
      ...row,
      pieces: parts.flatMap((part) =>
        row.pieces.filter((p) => p.part === part.id && p.value > 0),
      ),
    })),
  );
  const top = $derived(Math.max(1e-9, mark?.value ?? 0, ...drawn.map(total)));
  const used = $derived(
    parts.filter((part) =>
      drawn.some((r) => r.pieces.some((p) => p.part === part.id)),
    ),
  );
  const partOf = (id: string) => parts.find((p) => p.id === id)!;
  const percent = (v: number, of: number) =>
    `${((v / of) * 100).toFixed(v / of < 0.1 ? 1 : 0)}%`;
</script>

{#snippet cells(row: StackRow)}
  {@const sum = total(row)}
  <div class="relative flex h-8 items-center">
    <div
      class="flex h-4 shrink-0 gap-[2px]"
      style:width={span(share ? 1 : sum / top)}
    >
      {#each row.pieces as piece (piece.part)}
        <div
          class="h-full min-w-[2px] transition-opacity"
          style:flex="{piece.value / sum} 1 0"
          style:background={partOf(piece.part).color}
          style:opacity={focus.dims(piece.part) ? DIM : null}
          data-part={piece.part}
        ></div>
      {/each}
    </div>
    <span class="pl-2 text-xs whitespace-nowrap tabular-nums">
      {format(sum)}
    </span>
    {#if mark}
      <i
        class="pointer-events-none absolute inset-y-0 w-px bg-fg"
        style:left={span(mark.value / top)}
      ></i>
    {/if}
  </div>
{/snippet}

{#snippet tip(row: StackRow, hovered: string | null)}
  {@const sum = total(row)}
  <div class="mb-1 flex justify-between gap-4 font-medium">
    <span>{nameOf(row.id)}</span>
    <span class="tabular-nums">{format(sum)}</span>
  </div>
  {#each row.details ?? [] as { label, value } (label)}
    <div class="flex justify-between gap-4">
      <span class="text-muted">{label}</span>
      <span class="tabular-nums">{value}</span>
    </div>
  {/each}
  {#each row.pieces as piece (piece.part)}
    {@const part = partOf(piece.part)}
    <div
      class={[
        "flex items-center justify-between gap-4",
        hovered && hovered !== piece.part && "opacity-50",
      ]}
    >
      <span class="inline-flex items-center gap-1.5 text-muted">
        <i class="inline-block size-2" style:background={part.color}></i>
        {part.label}
      </span>
      <span class="tabular-nums">
        {format(piece.value)} · {percent(piece.value, sum)}
      </span>
    </div>
    {#if hovered === piece.part && piece.items}
      <ul class="mb-1 ml-3.5 space-y-0.5 text-muted">
        {#each piece.items as item (item)}<li>{item}</li>{/each}
      </ul>
    {/if}
  {/each}
{/snippet}

{#snippet reference()}
  <i class="inline-block h-3 w-px bg-fg"></i>
  {mark!.label}, {format(mark!.value)}
{/snippet}

<Legend
  items={used.map((p) => ({ label: p.label, color: p.color, key: p.id }))}
  children={mark ? reference : undefined}
/>

<Rows
  rows={drawn}
  label={(row) =>
    `${nameOf(row.id)}: ${format(total(row))}, ${row.pieces
      .map((p) => `${partOf(p.part).label} ${format(p.value)}`)
      .join(", ")}`}
  {cells}
  {tip}
/>
