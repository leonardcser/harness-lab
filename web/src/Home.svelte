<script lang="ts">
  // The studies of harness lab: the headline numbers of each agent, then what
  // each study asks.
  import Logo from "./ui/Logo.svelte";
  import Mark from "./ui/Mark.svelte";
  import home from "./data/home.json";
  import { href, STUDIES, type StudyId } from "./lib/route";
  import { IDS, nameOf, ordered } from "./lib/harnesses";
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

  const ABOUT: Record<StudyId, { text: string; date: string }> = {
    suite: {
      text: `The suite plays the model and the tools, adds faults, and checks what each agent sends and runs: ${home.suite.checks} checks of retries, streams, tool calls and more.`,
      date: `Run of ${home.suite.date}`,
    },
    bench: {
      text: "Startup time, memory, CPU time, session data and install size, measured on the same scripted work in the same container.",
      date: `Run of ${home.bench.date}`,
    },
    codebase: {
      text: "Code, tests, commits and the age of surviving lines, from the Git history of each open-source agent. Updated every week.",
      date: `Data of ${home.codebase.date}`,
    },
  };

  const all = ordered(IDS).map(nameOf);
  const names = `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
  const agents = ordered(IDS);
  const values = (study: StudyId, agent: string): number[] | undefined =>
    (home[study].agents as Record<string, number[]>)[agent];
</script>

<div class="max-w-3xl">
  <h1 class="text-3xl font-semibold tracking-tight">
    Comparing AI coding agents
  </h1>
  <p class="mt-4 leading-relaxed text-muted">
    Resource use, test results and Git history of {names}. The data and code are
    open.
  </p>
</div>

<div class="-mx-4 mt-12 overflow-x-auto px-4 sm:mx-0 sm:px-0">
  <table class="w-full min-w-[44rem] text-sm tabular-nums">
    <thead>
      <tr>
        <th class="sticky left-0 bg-bg"></th>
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
        <th class="sticky left-0 bg-bg py-2 text-left font-normal">Agent</th>
        {#each STUDIES as study (study.id)}
          {#each COLUMNS[study.id] as column, i (column.label)}
            <th class={["py-2 text-right font-normal", i === 0 && "pl-6"]}>
              {column.label}
            </th>
          {/each}
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each agents as agent (agent)}
        <tr class="border-t border-line" data-harness={agent}>
          <td class="sticky left-0 bg-bg py-2.5 pr-4"><Logo id={agent} /></td>
          {#each STUDIES as study (study.id)}
            {@const row = values(study.id, agent)}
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
  Startup and memory are medians at launch. Fails and gaps count the cases of
  the suite that an agent fails or meets only in part. Lower is better for these
  four metrics. Codebase shows the lines of each open-source agent and its
  commits per week over the last 12 weeks.
</p>

<h2 class="mt-16 text-lg font-semibold tracking-tight">The studies</h2>
<div class="mt-6 grid gap-x-10 gap-y-10 lg:grid-cols-3">
  {#each STUDIES as study (study.id)}
    {@const about = ABOUT[study.id]}
    <a
      href={href(study.id)}
      class="group flex flex-col border-t border-line pt-5"
    >
      <span class="flex items-center gap-2.5 text-sm font-semibold">
        <Mark of={study.id} />{study.title}
      </span>
      <span
        class="mt-4 text-xl font-semibold tracking-tight decoration-faint underline-offset-4 group-hover:underline"
      >
        {study.question}
      </span>
      <span class="mt-2 text-sm leading-relaxed text-muted">{about.text}</span>
      <span class="mt-4 text-xs text-faint">{about.date}</span>
    </a>
  {/each}
</div>
