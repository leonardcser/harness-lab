<script lang="ts">
  // The agents with their numbers, sortable by column. Narrow screens show one
  // column, which the reader picks.
  import { Icon } from "svelte-icons-pack";
  import { BsChevronDown } from "svelte-icons-pack/bs";
  import Logo from "../../ui/Logo.svelte";
  import { useFilter } from "../../lib/filter.svelte";
  import { colorOf } from "../../lib/harnesses";
  import { compact, count, decimal, days, share } from "../../lib/format";
  import type { SummaryRow } from "../summary";

  let { rows }: { rows: SummaryRow[] } = $props();
  const filter = useFilter();

  /** The columns, in the order of the values of a row. */
  const columns: { label: string; format: (v: number) => string }[] = [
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

  let sortBy = $state(3);
  let reversed = $state(false);
  const sort = (i: number) => {
    reversed = sortBy === i && !reversed;
    sortBy = i;
  };
  const shown = $derived(rows.filter((r) => filter.shown(r.id)));
  const sorted = $derived(
    rows.toSorted(
      (a, b) => (reversed ? -1 : 1) * (b.values[sortBy]! - a.values[sortBy]!),
    ),
  );
  const highest = (i: number) =>
    Math.max(...shown.map((r) => r.values[i]!)) || 1;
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
          Agent
        </th>
        <th class="py-2 pr-3 text-left font-normal text-muted max-md:hidden">
          Lines over time
        </th>
        {#each columns as column, i (column.label)}
          <th
            class={[
              "px-3 py-2 text-right font-normal",
              sortBy !== i && "max-md:hidden",
            ]}
          >
            <button
              class={[
                "whitespace-nowrap transition-colors",
                sortBy === i
                  ? "font-medium text-fg"
                  : "text-muted hover:text-fg",
              ]}
              onclick={() => sort(i)}
            >
              {column.label}<span
                class={["ml-0.5 inline-block w-2", sortBy !== i && "invisible"]}
              >
                {reversed ? "↑" : "↓"}
              </span>
            </button>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody class="[counter-reset:rank]">
      {#each sorted as h (h.id)}
        <tr
          class="border-b border-line bg-bg transition-colors [counter-increment:rank] last:border-0 hover:bg-soft"
          data-harness={h.id}
        >
          <td
            class="sticky left-0 bg-inherit py-3 font-mono text-xs text-faint before:content-[counter(rank)]"
          >
          </td>
          <td class="sticky left-8 bg-inherit py-3 pr-4 whitespace-nowrap">
            <div class="flex items-center gap-2">
              <a
                href={h.repo}
                class="decoration-faint underline-offset-2 hover:underline"
              >
                <Logo id={h.id} />
              </a>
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
            {@const v = h.values[i]!}
            <td
              class={[
                "px-3 py-3 text-right whitespace-nowrap",
                sortBy !== i && "max-md:hidden",
              ]}
            >
              <span class={sortBy === i ? "font-medium" : ""}>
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
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
