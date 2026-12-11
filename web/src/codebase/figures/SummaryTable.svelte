<script lang="ts">
  // The agents with their numbers, sortable by column. Narrow screens show one
  // column, which the reader picks.
  import { Icon } from "svelte-icons-pack";
  import { BsChevronDown } from "svelte-icons-pack/bs";
  import Logo from "../../ui/Logo.svelte";
  import SortButton from "../../ui/SortButton.svelte";
  import { colorOf } from "../../lib/harnesses";
  import { compact, count, decimal, days, share } from "../../lib/format";
  import { starsDate } from "../../lib/stars";
  import type { SummaryRow } from "../summary";

  let { rows }: { rows: SummaryRow[] } = $props();

  /** The columns, in the order of the values of a row. */
  const columns: { label: string; format: (v: number) => string }[] = [
    { label: "Stars", format: compact },
    { label: "Age", format: days },
    { label: "Commits", format: count },
    { label: "Per week", format: decimal },
    { label: "Lines", format: compact },
    { label: "Source", format: compact },
    { label: "Tests", format: compact },
    { label: "Tests / source", format: share },
    { label: "Files", format: count },
    { label: "Over 1k lines", format: count },
  ];

  let sortBy = $state(columns.findIndex(({ label }) => label === "Lines"));
  let reversed = $state(false);
  const sort = (i: number) => {
    reversed = sortBy === i && !reversed;
    sortBy = i;
  };
  const sorted = $derived(
    rows.toSorted((a, b) => {
      const left = a.values[sortBy];
      const right = b.values[sortBy];
      if (left === undefined) return right === undefined ? 0 : 1;
      if (right === undefined) return -1;
      return (reversed ? -1 : 1) * (right - left);
    }),
  );
  const highest = (i: number) =>
    Math.max(0, ...rows.map((row) => row.values[i] ?? 0)) || 1;
</script>

<!-- Narrow screens show one column, which the reader picks. -->
<label class="mb-4 flex items-center gap-3 text-sm md:hidden">
  <span class="text-muted">Show</span>
  <span class="relative min-w-0 flex-1">
    <select
      class="w-full appearance-none border border-line bg-bg py-1.5 pr-8 pl-2.5 text-base"
      value={sortBy}
      onchange={(e) => {
        reversed = false;
        sortBy = Number(e.currentTarget.value);
      }}
    >
      {#each columns as column, i (column.label)}<option value={i}>
          {column.label}
        </option>{/each}
    </select>
    <span
      class="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted"
      aria-hidden="true"
    >
      <Icon src={BsChevronDown} size={12} />
    </span>
  </span>
</label>
<div class="overflow-x-auto">
  <table class="w-full text-sm">
    <thead>
      <tr class="border-b border-line text-xs">
        <th
          class="sticky left-0 w-8 min-w-8 bg-bg py-2 text-left font-normal text-faint"
        >
          #
        </th>
        <th
          class="sticky left-8 bg-bg py-2 pr-4 text-left font-normal text-muted"
        >
          Harness
        </th>
        <th class="py-2 pr-3 text-left font-normal text-muted max-md:hidden">
          Lines over time
        </th>
        {#each columns as column, i (column.label)}
          <th
            scope="col"
            aria-sort={sortBy === i
              ? reversed
                ? "ascending"
                : "descending"
              : undefined}
            class={[
              "px-3 py-2 text-right font-normal",
              sortBy !== i && "max-md:hidden",
            ]}
          >
            <SortButton
              label={column.label}
              active={sortBy === i}
              {reversed}
              onclick={() => sort(i)}
            />
          </th>
        {/each}
      </tr>
    </thead>
    <tbody class="[counter-reset:rank]">
      {#each sorted as h (h.id)}
        <tr
          class="border-b border-line bg-bg transition-colors [counter-increment:rank] last:border-0 hover:bg-soft"
          data-overview-agent={h.id}
        >
          <td
            class="sticky left-0 bg-inherit py-3 font-mono text-xs text-faint before:content-[counter(rank)]"
          >
          </td>
          <td class="sticky left-8 bg-inherit py-3 pr-4 whitespace-nowrap">
            <div class="flex items-center gap-2">
              <Logo id={h.id} repository />
              <a
                href={`${h.repo}/commit/${h.sha}`}
                class="font-mono text-xs text-faint hover:text-muted hover:underline max-sm:hidden"
              >
                {h.tip}
              </a>
            </div>
          </td>
          <td class="py-3 pr-3 max-md:hidden">
            <svg
              width="72"
              height="20"
              aria-hidden="true"
              class="block overflow-visible"
            >
              <path
                d={h.spark}
                fill="none"
                stroke={colorOf(h.id)}
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
          </td>
          {#each columns as column, i (column.label)}
            {@const v = h.values[i]}
            <td
              class={[
                "px-3 py-3 text-right whitespace-nowrap",
                sortBy !== i && "max-md:hidden",
              ]}
            >
              {#if v === undefined}
                <span class="text-faint">-</span>
              {:else}
                <span
                  class={sortBy === i ? "font-medium" : ""}
                  title={column.label === "Stars" ? count(v) : undefined}
                >
                  {column.format(v)}
                </span>
                <div class="mt-1.5 ml-auto h-0.5 w-14 bg-line">
                  <div
                    class={[
                      "ml-auto h-full",
                      sortBy === i ? "bg-fg" : "bg-faint",
                    ]}
                    style:width="{(v / highest(i)) * 100}%"
                  ></div>
                </div>
              {/if}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p class="mt-2 text-xs text-faint">
  GitHub stars are for the linked repositories as of <time datetime={starsDate}>
    {starsDate}
  </time>.
</p>
