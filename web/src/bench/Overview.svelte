<script lang="ts">
  // The table of the headline measures. It is an island because it sorts and
  // because its leaders, ranks and bars follow the harnesses that the reader
  // shows.
  import { Icon } from "svelte-icons-pack";
  import { BsChevronDown } from "svelte-icons-pack/bs";
  import Logo from "../ui/Logo.svelte";
  import { nameOf } from "../lib/harnesses";
  import { useFilter } from "../lib/filter.svelte";
  import type { Stat } from "./data";
  import type { Column } from "./measures";
  import { FORMATS } from "./units";

  type Agent = { id: string; version: string; repo: string; release: string };

  let {
    groups,
    agents,
  }: {
    groups: { label: string; measures: Column[] }[];
    agents: Agent[];
  } = $props();

  const filter = useFilter();
  const columns = $derived(groups.flatMap((g) => g.measures));
  const value = (column: Column, agent: string) => column.stats[agent]?.median;

  type Key = number | "leads";
  // A column index, or "leads": the number of columns an agent clearly leads.
  // Each sort starts with the best first, and a second click reverses it.
  let sortBy = $state<Key>("leads");
  let reversed = $state(false);
  // Narrow screens show one column, which the reader picks.
  let picked = $state(0);
  const sort = (key: Key) => {
    reversed = sortBy === key && !reversed;
    sortBy = key;
    if (key !== "leads") picked = key;
  };
  // Only agents with results appear, and only those that the reader shows
  // take part in ranks and leads.
  const measured = $derived(
    agents.filter(
      (a) =>
        filter.shown(a.id) && columns.some((c) => value(c, a.id) !== undefined),
    ),
  );
  /** The agent that is clearly lowest in a column, if any. Its worst run must
   * beat the runner-up's best run, by 10% and by the column's floor. Smaller
   * differences can be noise, or too small to notice. */
  const leaderOf = (column: Column): string | undefined => {
    const ranked = measured
      .map((agent) => ({ agent: agent.id, stat: column.stats[agent.id] }))
      .filter((r): r is { agent: string; stat: Stat } => r.stat !== undefined)
      .sort((a, b) => a.stat.median - b.stat.median);
    const [first, second] = ranked;
    if (!first) return undefined;
    if (!second) return first.agent;
    const clear =
      first.stat.max < second.stat.min &&
      first.stat.median <= 0.9 * second.stat.median &&
      second.stat.median - first.stat.median >= column.floor;
    return clear ? first.agent : undefined;
  };
  // Leaders change only with the harnesses shown, so they are computed once
  // for each choice rather than in every sort and cell.
  const leaders = $derived(new Map(columns.map((c) => [c, leaderOf(c)])));
  const leader = (column: Column) => leaders.get(column);
  /** The names of the columns that each agent clearly leads. */
  const leads = $derived.by(() => {
    const names = new Map<string, string[]>();
    for (const [column, agent] of leaders)
      if (agent) names.set(agent, [...(names.get(agent) ?? []), column.name]);
    return names;
  });
  const led = (agent: string) => leads.get(agent) ?? [];
  const count = (agent: string) => led(agent).length;
  const sentence = (names: string[]) =>
    names.length < 2
      ? names.join("")
      : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  // Agents stay in alphabetical order within a tie: no other rule decides it.
  const byLeads = $derived(
    [...measured].sort((a, b) => count(b.id) - count(a.id)),
  );
  const sorted = $derived.by(() => {
    const sign = reversed ? -1 : 1;
    if (sortBy === "leads")
      return [...measured].sort((a, b) => sign * (count(b.id) - count(a.id)));
    const column = columns[sortBy];
    // Agents without a value stay last.
    return [...measured].sort((a, b) => {
      const [va, vb] = [value(column!, a.id), value(column!, b.id)];
      if (va === undefined || vb === undefined)
        return (va === undefined ? 1 : 0) - (vb === undefined ? 1 : 0);
      return sign * (va - vb);
    });
  });
  /** An agent's rank by leads. Agents with as many leads share a rank. */
  const rank = (agent: string) =>
    1 + measured.filter((a) => count(a.id) > count(agent)).length;
  const highest = (column: Column) =>
    Math.max(...measured.map((a) => value(column, a.id) ?? 0));
</script>

{#snippet sorter(key: Key, label: string, title?: string)}
  <button
    class={[
      "whitespace-nowrap transition-colors",
      sortBy === key ? "font-medium text-fg" : "text-muted hover:text-fg",
    ]}
    {title}
    onclick={() => sort(key)}
  >
    {label}<span
      class={["ml-0.5 inline-block w-2", sortBy !== key && "invisible"]}
    >
      {reversed ? "↑" : "↓"}
    </span>
  </button>
{/snippet}

<label class="mb-4 flex items-center gap-3 text-sm md:hidden">
  <span class="text-muted">Show</span>
  <span class="relative min-w-0 flex-1">
    <select
      class="w-full appearance-none border border-line bg-bg py-1.5 pr-8 pl-2.5 text-base"
      value={picked}
      onchange={(e) => {
        reversed = false;
        sortBy = picked = Number(e.currentTarget.value);
      }}
    >
      {#each groups as group (group.label)}
        <optgroup label={group.label}>
          {#each group.measures as column (column.name)}
            {@const i = columns.indexOf(column)}
            <option value={i}>
              {column.name.charAt(0).toUpperCase()}{column.name.slice(1)}
            </option>
          {/each}
        </optgroup>
      {/each}
    </select>
    <span
      class="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted"
      aria-hidden="true"
    >
      <Icon src={BsChevronDown} size={12} />
    </span>
  </span>
</label>
<!-- Medium screens scroll the table, with the rank and agent fixed. -->
<div class="overflow-x-auto">
  <table class="w-full text-sm tabular-nums">
    <thead>
      <tr class="text-xs text-faint max-md:hidden">
        <th colspan="2" class="sticky left-0 bg-bg"></th>
        <th></th>
        {#each groups as group (group.label)}
          <th
            colspan={group.measures.length}
            class="px-3 pb-1 text-right font-normal"
          >
            <div class="border-b border-line pb-1">{group.label}</div>
          </th>
        {/each}
      </tr>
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
        <th class="py-2 pr-3 text-right font-normal">
          {@render sorter(
            "leads",
            "Leads",
            "The columns where the agent is clearly lowest: all its runs beat all runs of the next agent, by at least 10%. Agents with as many leads share a rank.",
          )}
        </th>
        {#each columns as column, i (i)}
          <th
            class={[
              "px-3 py-2 text-right font-normal",
              i !== picked && "max-md:hidden",
            ]}
          >
            {@render sorter(i, column.label)}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each sorted as agent (agent.id)}
        <tr
          data-harness={agent.id}
          class="border-b border-line bg-bg transition-colors last:border-0 hover:bg-soft"
        >
          <td
            class="sticky left-0 bg-inherit py-3 font-mono text-xs text-faint"
          >
            {rank(agent.id)}
          </td>
          <td class="sticky left-8 bg-inherit py-3 pr-4 whitespace-nowrap">
            <div class="flex items-center gap-2">
              <Logo id={agent.id} href={agent.repo} />
              <a
                href={agent.release}
                class="text-xs text-faint hover:text-muted hover:underline max-sm:hidden"
              >
                {agent.version}
              </a>
            </div>
          </td>
          <td class="py-3 pr-3 text-right">{count(agent.id)}</td>
          {#each columns as column, i (i)}
            {@const own = value(column, agent.id)}
            {@const lead = leader(column) === agent.id}
            <td
              class={[
                "px-3 py-3 text-right whitespace-nowrap",
                i !== picked && "max-md:hidden",
              ]}
            >
              {#if own === undefined}
                <span class="text-faint">-</span>
              {:else}
                <span class={lead ? "font-medium text-accent" : ""}>
                  {FORMATS[column.unit](own)}
                </span>
                <div class="mt-1.5 ml-auto h-0.5 w-14 bg-line">
                  <div
                    class={["ml-auto h-full", lead ? "bg-accent" : "bg-faint"]}
                    style:width="{(own / highest(column)) * 100}%"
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

<ul class="mt-6 max-w-3xl space-y-2 text-sm leading-relaxed">
  {#each byLeads.filter((a) => count(a.id) > 0) as agent (agent.id)}
    <li>
      <span class="mr-1 align-[-3px]"><Logo id={agent.id} name={false} /></span>
      {nameOf(agent.id)}
      <span class="text-muted">
        is clearly lowest on {sentence(led(agent.id))}.
      </span>
    </li>
  {/each}
</ul>
