<script lang="ts">
  // What each agent does, in the order of the spec: a scorecard per agent,
  // then a table per area of the spec with a row per check variant, each cell
  // a colored box. A row opens to the evidence of each cell. Cases the suite
  // plans stay in their place, so the page shows the whole spec.
  //
  // The markup is static and holds every agent, level and variant. Agents
  // hide through `data-harness`. `data-off` marks what the filters hide;
  // `data-open` marks an expanded row.
  import HarnessColumnHeading from "../ui/HarnessColumnHeading.svelte";
  import Logo from "../ui/Logo.svelte";
  import SortButton from "../ui/SortButton.svelte";
  import Prose from "./Prose.svelte";
  import { href } from "../lib/route";
  import {
    AGENTS,
    releaseUrl,
    CHECKS,
    GRADED,
    NUMBERS,
    SUITE,
    BOX,
    CELLS,
    cellAt,
    shownCases,
    summaryOf,
    type Cell,
    type Check,
    type Level,
    type SpecArea,
    type Tone,
  } from "./suite";

  // By default the graded levels show.
  const graded = (level: Level) => GRADED.includes(level);

  /** The parts of an area: section titles, checks, and cases not measured
   * yet. Each case is numbered as in the spec; `group` is its section. */
  type Line =
    | { kind: "section"; number: string; title: string }
    | { kind: "check"; group: string; number: string; check: Check }
    | { kind: "planned"; group: string; number: string; text: string };
  function linesOf(area: SpecArea): Line[] {
    const lines: Line[] = [];
    for (const section of area.sections) {
      const group = section.number;
      const body: Line[] = [];
      shownCases(section).forEach((item, n) => {
        const number = `${group}.${n + 1}`;
        if (item.status === "done") {
          const check = CHECKS.get(item.check);
          if (check) body.push({ kind: "check", group, number, check });
        } else body.push({ kind: "planned", group, number, text: item.text });
      });
      if (body.length && section.title)
        lines.push({ kind: "section", number: group, title: section.title });
      lines.push(...body);
    }
    return lines;
  }
  const areas = SUITE.spec
    .map((area) => ({ area, lines: linesOf(area) }))
    .filter(({ lines }) => lines.length);
  // Whether a line shows with the default filters.
  const initial = (item: Line) =>
    item.kind === "planned" ||
    (item.kind === "check" && graded(item.check.level));
  const sectionOn = (lines: Line[], group: string) =>
    lines.some((l) => l.kind !== "section" && l.group === group && initial(l));

  const table = "w-full min-w-(--table) table-fixed text-[13px]";
  // The case names stay put while the agents scroll sideways. On phones the
  // tables reach the screen edges, so the names get the page padding.
  const pinned =
    "sticky left-0 z-10 bg-inherit max-sm:pl-4 max-lg:shadow-[inset_-1px_0_var(--color-line)]";
  const line = "shadow-[inset_0_-1px_0_var(--color-line)]";
  // A title over the whole width, which stays in view while the agents
  // scroll sideways.
  const full =
    "sticky left-0 flex w-fit max-w-[100vw] items-baseline gap-x-2 max-sm:px-4 sm:max-w-[calc(100vw-3rem)]";

  // The outcomes the summary counts, in the order of how much they matter.
  const COUNTS: {
    tone: "fail" | "gap" | "pass" | "unsupported" | "tested";
    label: string;
    text: string;
    bar: string;
    /** Left out on phones, where the problems matter most. */
    wide?: boolean;
  }[] = [
    {
      tone: "fail",
      label: "Fails",
      text: "font-medium text-remove",
      bar: "bg-remove",
    },
    { tone: "gap", label: "Gaps", text: "text-gap", bar: "bg-gap" },
    { tone: "tested", label: "Coverage", text: "", bar: "bg-faint" },
    { tone: "pass", label: "Passes", text: "", bar: "bg-faint", wide: true },
    {
      tone: "unsupported",
      label: "Unsupported",
      text: "text-muted",
      bar: "bg-faint",
      wide: true,
    },
  ];
  const PROBLEM_KINDS = [
    { tone: "fail", label: "Fails", dot: "bg-remove" },
    { tone: "gap", label: "Gaps", dot: "bg-gap" },
  ] as const;
  const summaries = AGENTS.map((agent) => ({
    agent,
    ...summaryOf(agent, CELLS),
  })).sort((a, b) => b.count.fail - a.count.fail);
  // The most of each outcome, which fills its bar.
  const highest = Object.fromEntries(
    COUNTS.map(({ tone }) => [
      tone,
      Math.max(...summaries.map((s) => s.count[tone])),
    ]),
  ) as Record<(typeof COUNTS)[number]["tone"], number>;
  const LEVEL_MARK: Record<Level, string> = {
    required: "text-muted",
    recommended: "text-muted",
    optional: "text-faint",
    info: "text-faint",
  };
</script>

{#snippet version(agent: string)}
  {@const v = SUITE.harnesses[agent]!.version}
  {@const url = releaseUrl(agent, v)}
  {#if url}<a href={url} class="hover:text-muted hover:underline">
      {v}
    </a>{:else}{v}{/if}
{/snippet}

{#snippet box(cell: Cell)}
  <div
    class="flex h-8 min-w-0 items-center gap-1.5 px-2.5 text-xs"
    title={cell.text}
  >
    <span class="truncate">{cell.text}</span>
  </div>
{/snippet}

{#snippet columns()}
  <colgroup>
    <col style:width="var(--first)" />
    {#each AGENTS as agent (agent)}<col
        data-col={agent}
        style:width="calc((100% - var(--first)) / max(1,
        var(--visible-harnesses, {AGENTS.length})))"
      />{/each}
  </colgroup>
{/snippet}

{#snippet number(value: string)}
  <span class="shrink-0 font-mono text-[11px] font-normal text-faint">
    {value}
  </span>
{/snippet}

<div class="results" data-evidence={`${href("suite")}evidence/`}>
  <!-- One row per agent: how its judged variants came out. A row with
       problems opens to them: the checks it fails or has a gap in, which lead
       to each check's row. -->
  <div class="mb-2 flex flex-wrap items-center justify-between gap-x-4 text-xs">
    <label class="flex min-h-9 cursor-pointer items-center gap-1.5 font-medium">
      <input type="checkbox" class="check" autocomplete="off" data-common />
      Common checks
    </label>
    <span class="text-muted" role="status">
      Coverage counts passes, fails and gaps out of <span data-total>
        {SUITE.checks
          .filter((c) => graded(c.level))
          .reduce((n, c) => n + c.variants.length, 0)}
      </span> variants.
    </span>
  </div>
  <p hidden data-no-matches class="py-4 text-sm text-muted" role="status">
    No variants match these filters.
  </p>
  <div class="overflow-x-auto">
    <table class="summary w-full text-sm tabular-nums">
      <thead>
        <tr class="border-b border-line text-xs">
          <th
            class="sticky left-0 bg-bg py-2 pr-2 text-left font-normal text-muted sm:pr-4"
          >
            Harness
          </th>
          {#each COUNTS as { tone, label, wide } (tone)}
            <th
              class={[
                "px-1 py-2 text-right font-normal text-muted sm:px-3",
                wide && "max-md:hidden",
              ]}
              data-summary-sort={tone}
              aria-sort={tone === "fail" ? "descending" : undefined}
            >
              <SortButton {label} active={tone === "fail"} reversed={false} />
            </th>
          {/each}
          <th
            class="py-2 pl-2 text-right font-normal text-muted max-md:hidden sm:pl-3"
            data-summary-sort="problems"
          >
            <SortButton label="Problems" active={false} reversed={false} />
          </th>
        </tr>
      </thead>
      {#each summaries as { agent, count, problems } (agent)}
        <tbody
          data-harness={agent}
          data-summary-values={JSON.stringify({
            ...count,
            problems: problems.length,
          })}
        >
          <tr
            class={[
              "group/row border-b border-line bg-bg transition-colors hover:bg-soft data-[open]:bg-soft",
              "data-[summary]:cursor-pointer",
            ]}
            data-summary={problems.length ? "" : undefined}
          >
            <td
              class="sticky left-0 bg-inherit py-3 pr-2 whitespace-nowrap max-[360px]:pr-0 sm:pr-4"
            >
              <div class="flex items-center gap-2 max-[360px]:gap-1">
                {#if problems.length}
                  <button
                    type="button"
                    class="-ml-1 flex size-5 cursor-pointer items-center justify-center text-faint group-hover/row:text-muted"
                    aria-expanded="false"
                    aria-label={`Problems of ${agent}`}
                  >
                    <span
                      class="transition-transform group-data-[open]/row:rotate-90"
                      aria-hidden="true"
                    >
                      ›
                    </span>
                  </button>
                {:else}
                  <span class="-ml-1 size-5" aria-hidden="true"></span>
                {/if}
                <Logo id={agent} repository />
                <span class="text-xs text-faint max-lg:hidden">
                  {@render version(agent)}
                </span>
              </div>
            </td>
            {#each COUNTS as { tone, text, bar, wide } (tone)}
              <td
                data-count={tone}
                data-zero={count[tone] ? undefined : ""}
                class={[
                  "px-1 py-3 text-right whitespace-nowrap data-[zero]:text-faint sm:px-3",
                  text,
                  wide && "max-md:hidden",
                ]}
                style:--count={count[tone]}
              >
                <span>{count[tone]}</span>
                <div class="mt-1.5 ml-auto h-0.5 w-10 bg-line sm:w-14">
                  <div
                    class={["ml-auto h-full", bar]}
                    style:width="calc(var(--count) / var(--most-{tone}, {highest[
                      tone
                    ] || 1}) * 100%)"
                  ></div>
                </div>
              </td>
            {/each}
            <td
              data-count="problems"
              class="py-3 pl-2 text-right whitespace-nowrap max-md:hidden sm:pl-3"
            >
              <span class="text-muted">
                {problems.length || "none"}
              </span>
            </td>
          </tr>
          {#if problems.length}
            {@const kinds = PROBLEM_KINDS.filter(({ tone }) => count[tone] > 0)}
            <!-- The problems, fails and then gaps, each in the order of the
                 spec. One kind alone flows into two columns. -->
            <tr class="detail border-b border-line bg-soft">
              <td colspan={COUNTS.length + 2} class="px-4 pt-4 pb-6 sm:px-6">
                <div
                  class={[
                    "grid gap-x-12 gap-y-6",
                    kinds.length > 1 && "md:grid-cols-2",
                  ]}
                >
                  {#each kinds as { tone, label, dot } (tone)}
                    {@const checks = problems.filter(
                      (problem) => problem[tone] > 0,
                    )}
                    <div class="min-w-0" data-kind-count={tone}>
                      <h3
                        class="flex items-center gap-2 text-xs font-medium text-muted"
                      >
                        <span
                          class={["size-1.5 rounded-full", dot]}
                          aria-hidden="true"
                        ></span>
                        {label}
                      </h3>
                      <ul
                        class={[
                          "mt-2 text-[13px]",
                          kinds.length === 1 && "gap-x-12 md:columns-2",
                        ]}
                      >
                        {#each checks as problem (problem.check.id)}
                          {@const { check } = problem}
                          <li class="break-inside-avoid border-t border-line">
                            <a
                              href={`#${encodeURIComponent(check.id)}`}
                              class="grid grid-cols-[3rem_1fr] items-baseline gap-x-2 py-2 hover:text-accent sm:grid-cols-[3.25rem_1fr_auto]"
                              data-problem={check.id}
                            >
                              <span class="font-mono text-[11px] text-faint">
                                {NUMBERS.get(check.id)}
                              </span>
                              <span class="min-w-0 whitespace-normal">
                                <Prose text={check.title} />
                              </span>
                              <span
                                class="text-xs text-faint max-sm:col-start-2 max-sm:mt-0.5"
                              >
                                {check.level} ·
                                <span data-variants>
                                  {problem[tone]}
                                  {problem[tone] === 1 ? "variant" : "variants"}
                                </span>
                              </span>
                            </a>
                          </li>
                        {/each}
                      </ul>
                    </div>
                  {/each}
                </div>
              </td>
            </tr>
          {/if}
        </tbody>
      {/each}
    </table>
  </div>

  {#each areas as { area, lines } (area.number)}
    <section
      id={`area-${area.number}`}
      data-area={area.number}
      data-off={lines.some(initial) ? undefined : ""}
      class="area mt-10 border-t border-line pt-10 sm:pt-12"
    >
      <h2
        class="flex items-baseline gap-3 text-lg font-semibold tracking-tight"
      >
        <span class="font-mono text-sm font-normal text-faint">
          {area.number}
        </span>{area.title}
      </h2>
      {#if area.intro}<p
          class="mt-2 max-w-xl text-sm leading-relaxed text-muted"
        >
          {area.intro}
        </p>{/if}
      <!-- The header is a table of its own, so it stays under the site header
           while the body scrolls by, and follows the body sideways. -->
      <div
        class="mt-6 [--first:8rem] max-sm:-mx-4 sm:[--first:11rem]"
        style:--table="calc(11rem + var(--visible-harnesses, {AGENTS.length}) *
        6.5rem)"
      >
        <div class="head sticky top-(--chrome) z-20 overflow-hidden">
          <table class={table}>
            {@render columns()}
            <thead>
              <tr class="bg-bg">
                <th
                  class={[
                    pinned,
                    line,
                    "max-lg:shadow-[inset_0_-1px_0_var(--color-line),inset_-1px_0_var(--color-line)]",
                    "pr-3 pb-2.5 text-left align-bottom text-xs font-medium",
                  ]}
                >
                  <!-- The area, and the section under the header, stay named
                       while their rows scroll by. -->
                  <div class="truncate">
                    <span class="font-mono font-normal text-faint">
                      {area.number}
                    </span>
                    {area.title}
                  </div>
                  <div
                    class="current mt-0.5 truncate text-[11px] font-normal text-faint"
                  >
                    &nbsp;
                  </div>
                </th>
                {#each AGENTS as agent (agent)}
                  {@const v = SUITE.harnesses[agent]!.version}
                  <th
                    data-harness={agent}
                    class={[
                      line,
                      "overflow-hidden px-2.5 pt-3 pb-2.5 text-left align-top font-normal",
                    ]}
                  >
                    <HarnessColumnHeading
                      id={agent}
                      version={v}
                      versionUrl={releaseUrl(agent, v)}
                    />
                  </th>
                {/each}
              </tr>
            </thead>
          </table>
        </div>
        <div class="body overflow-x-auto">
          <table class={table}>
            {@render columns()}
            {#each lines as item, n (n)}
              {#if item.kind === "section"}
                <tbody
                  data-kind="section"
                  data-group={item.number}
                  data-area={area.number}
                  data-section={`${item.number} ${item.title}`}
                  data-off={sectionOn(lines, item.number) ? undefined : ""}
                >
                  <tr>
                    <th colspan={AGENTS.length + 1} class="pt-7 pb-2 text-left">
                      <div class={[full, "text-sm font-medium text-muted"]}>
                        <span class="font-mono text-xs font-normal text-faint">
                          {item.number}
                        </span>
                        {item.title}
                      </div>
                    </th>
                  </tr>
                </tbody>
              {:else if item.kind === "planned"}
                <tbody data-kind="planned" data-group={item.group}>
                  <tr class="border-t border-line">
                    <th
                      colspan={AGENTS.length + 1}
                      class="py-2.5 text-left font-normal"
                    >
                      <div class={[full, "text-faint"]}>
                        {@render number(item.number)}
                        <span class="[overflow-wrap:anywhere]">
                          <Prose text={item.text} />
                        </span>
                        <span class="text-xs whitespace-nowrap">
                          · planned
                        </span>
                      </div>
                    </th>
                  </tr>
                </tbody>
              {:else}
                {@const check = item.check}
                <tbody
                  data-kind="check"
                  data-check={check.id}
                  data-group={item.group}
                  data-level={check.level}
                  data-off={graded(check.level) ? undefined : ""}
                >
                  <tr id={check.id} class="scroll-mt-16 border-t border-line">
                    <th
                      colspan={AGENTS.length + 1}
                      class="pt-2.5 pb-1.5 text-left"
                    >
                      <div class={full}>
                        {@render number(item.number)}
                        <span class="min-w-0">
                          <span class="font-medium">{check.title}</span>
                          <span
                            class={[
                              "text-xs font-normal whitespace-nowrap",
                              LEVEL_MARK[check.level],
                            ]}
                          >
                            · {check.level}
                          </span>
                        </span>
                      </div>
                    </th>
                  </tr>
                  {#each check.variants as variant (variant)}
                    <!-- The row opens on a click anywhere in it; the button
                         is the keyboard's way, and its click reaches the row. -->
                    <tr
                      data-variant={variant}
                      class="variant cursor-pointer bg-bg transition-colors hover:bg-soft data-[open]:bg-soft"
                    >
                      <th class={[pinned, "py-0 pr-3 text-left font-normal"]}>
                        <button
                          type="button"
                          class="flex w-full min-w-0 cursor-pointer items-baseline gap-2 text-left"
                          aria-expanded="false"
                        >
                          <span
                            class="chevron w-2 shrink-0 text-faint transition-transform"
                            aria-hidden="true"
                          >
                            ›
                          </span>
                          <span class="truncate text-muted">{variant}</span>
                        </button>
                      </th>
                      {#each AGENTS as agent (agent)}
                        {@const cell = cellAt(check, variant, agent)}
                        <!-- A ring in the page color keeps each cell a box of
                             its own, also among neighbors of the same color. -->
                        <td
                          data-harness={agent}
                          data-text={cell.text}
                          data-tone={cell.tone}
                          class={[
                            "p-0 shadow-[inset_0_0_0_1px_var(--bg)]",
                            BOX[cell.tone],
                          ]}
                        >
                          {@render box(cell)}
                        </td>
                      {/each}
                    </tr>
                  {/each}
                </tbody>
              {/if}
            {/each}
          </table>
        </div>
      </div>
    </section>
  {/each}
</div>
