<script lang="ts">
  import Logo from "./ui/Logo.svelte";
  import Mark from "./ui/Mark.svelte";
  import SortButton from "./ui/SortButton.svelte";
  import home from "./data/home.json";
  import { href, STUDIES, type StudyId } from "./lib/route";
  import { comparedIds } from "./lib/filter.svelte";
  import { starsDate, starsOf } from "./lib/stars";
  import { compact, count, bytes, decimal, seconds } from "./lib/format";

  type Column = { label: string; format: (n: number) => string };
  const COLUMNS: Record<StudyId, Column[]> = {
    suite: [
      { label: "Fails", format: count },
      { label: "Gaps", format: count },
    ],
    bench: [
      { label: "Startup", format: seconds },
      { label: "Memory", format: bytes },
    ],
    codebase: [
      { label: "Lines", format: compact },
      { label: "Commits / week", format: decimal },
    ],
  };

  const harnesses = comparedIds;
  const values = (study: StudyId, harness: string): number[] | undefined =>
    (home[study].agents as Record<string, number[]>)[harness];

  type Direction = "ascending" | "descending";
  type SortGroup = StudyId | "stars";
  const defaultDirection = (study: SortGroup): Direction =>
    study === "codebase" || study === "stars" ? "descending" : "ascending";
  let sort = $state<{
    study: SortGroup;
    index: number;
    direction: Direction;
  }>();
  const starsDirection = $derived(
    sort?.study === "stars" ? sort.direction : undefined,
  );
  function sortBy(study: SortGroup, index: number) {
    const current = sort;
    const direction =
      current?.study === study && current.index === index
        ? current.direction === "ascending"
          ? "descending"
          : "ascending"
        : defaultDirection(study);
    sort = { study, index, direction };
  }

  const sortedHarnesses = $derived.by(() => {
    if (!sort) return harnesses;
    const { study, index, direction } = sort;
    return harnesses.toSorted((a, b) => {
      const left = study === "stars" ? starsOf(a) : values(study, a)?.[index];
      const right = study === "stars" ? starsOf(b) : values(study, b)?.[index];
      if (left === undefined) return right === undefined ? 0 : 1;
      if (right === undefined) return -1;
      return direction === "ascending" ? left - right : right - left;
    });
  });
</script>

<div class="max-w-3xl">
  <h1 class="text-3xl font-semibold tracking-tight">
    Comparing AI coding harnesses
  </h1>
  <p class="mt-4 leading-relaxed text-muted">
    Resource use, test results and Git history across {harnesses.length} harnesses.
    The data and code are open.
  </p>
</div>

<div class="-mx-4 mt-12 overflow-x-auto px-4 sm:mx-0 sm:px-0">
  <table class="w-full min-w-[50rem] text-sm tabular-nums">
    <thead>
      <tr>
        <th class="sticky left-0 bg-bg"></th>
        <th></th>
        {#each STUDIES as study (study.id)}
          <th
            colspan={COLUMNS[study.id].length}
            class="pb-2 pl-6 text-left font-medium"
          >
            <a
              href={href(study.id)}
              class="flex items-center gap-2 border-b border-line pb-2 transition-colors hover:text-muted"
            >
              <Mark of={study.id} />{study.title}
            </a>
          </th>
        {/each}
      </tr>
      <tr class="text-xs text-muted">
        <th class="sticky left-0 bg-bg py-2 text-left font-normal">Harness</th>
        <th
          scope="col"
          aria-sort={starsDirection}
          class="py-2 text-right font-normal"
        >
          <SortButton
            label="Stars"
            active={starsDirection !== undefined}
            reversed={starsDirection === "ascending"}
            onclick={() => sortBy("stars", 0)}
          />
        </th>
        {#each STUDIES as study (study.id)}
          {#each COLUMNS[study.id] as column, i (column.label)}
            {@const direction =
              sort?.study === study.id && sort.index === i
                ? sort.direction
                : undefined}
            <th
              scope="col"
              aria-sort={direction}
              class={["py-2 text-right font-normal", i === 0 && "pl-6"]}
            >
              <SortButton
                label={column.label}
                active={direction !== undefined}
                reversed={direction !== defaultDirection(study.id)}
                onclick={() => sortBy(study.id, i)}
              />
            </th>
          {/each}
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each sortedHarnesses as harness (harness)}
        {@const stars = starsOf(harness)}
        <tr class="border-t border-line" data-harness={harness}>
          <td class="sticky left-0 bg-bg py-2.5 pr-4">
            <Logo id={harness} repository showArrow />
          </td>
          <td
            class={["py-2.5 text-right", stars === undefined && "text-faint"]}
            title={stars === undefined ? undefined : count(stars)}
          >
            {stars === undefined ? "-" : compact(stars)}
          </td>
          {#each STUDIES as study (study.id)}
            {@const row = values(study.id, harness)}
            {#each COLUMNS[study.id] as column, i (column.label)}
              {@const value = row?.[i]}
              <td
                class={[
                  "py-2.5 text-right",
                  i === 0 && "pl-6",
                  value === undefined && "text-faint",
                  study.id === "suite" && i === 0 && value && "text-remove",
                ]}
              >
                {value === undefined ? "-" : column.format(value)}
              </td>
            {/each}
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p class="mt-4 text-xs leading-relaxed text-faint">
  Startup and memory are medians at launch. Fails and gaps count the test
  variants that a harness fails or meets only in part. Lower is better for these
  four metrics. The codebase study shows lines of code and average weekly
  commits over the last 12 weeks for each open-source harness.
</p>
<p class="mt-2 text-xs text-faint">
  GitHub stars are for the linked repositories as of <time datetime={starsDate}>
    {starsDate}
  </time>.
</p>
