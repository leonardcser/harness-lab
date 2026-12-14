<script lang="ts">
  import Logo from "../ui/Logo.svelte";
  import Section from "../ui/Section.svelte";
  import { SUITE_REPO as REPO } from "../lib/site";
  import {
    AGENTS,
    EXCLUDED,
    LEVELS,
    RUN_DATE,
    SUITE,
    shownCases,
  } from "./suite";

  const APIS = [
    ["Chat Completions", "OpenAI's /v1/chat/completions"],
    ["Responses", "OpenAI's /v1/responses"],
    ["Anthropic Messages", "Anthropic's /v1/messages"],
  ];
  const TOOLS = [
    [
      "MCP tool",
      "The same test tool, discovered through each harness’s MCP client.",
    ],
    [
      "Own tool",
      "The agent's own shell tool, which runs the suite's tool as a command.",
    ],
    ["No tool", "For checks of plain text, such as a stream that stops."],
  ];
  const RULES = [
    "Each tool call gets a result in the next message, and each result answers a call.",
    "Anthropic tool call IDs are unique and tool results come first in their message.",
    "Anthropic thinking and redacted_thinking blocks in a tool loop come back unchanged and in order, with their signatures.",
    "Responses reasoning items come back with their encrypted content.",
    "For Chat thinking models that require replay, reasoning_content comes back unchanged during a tool loop.",
    "Tool names match the API's pattern and Anthropic's are unique, Anthropic allows at most four cache breakpoints, and text blocks are not empty.",
  ];
</script>

<div class="max-w-3xl">
  <h1 class="text-3xl font-semibold tracking-tight">How the suite works</h1>
  <p class="mt-4 leading-relaxed text-muted">
    A local provider plays the model. We judge each harness by its requests,
    tool calls, files and exit status, not its internal code.
  </p>
</div>

<div class="mt-10">
  <Section
    title="Reading the results"
    description="Each row tests one variant of a check. Open it to see the evidence."
  >
    <div class="max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
      <p>
        <strong>Coverage</strong> counts variants with a pass, fail or gap. If
        several cases feed one cell, we count it once using the worst measured
        result. <strong>Problems</strong> counts distinct checks with a fail or gap.
      </p>
      <p>
        <strong>Common checks</strong> keeps only variants measured for every selected
        harness. This equalizes coverage, not the API or tool route. Info rows describe
        behavior and never count toward coverage.
      </p>
      {#if SUITE.verified}
        <p>
          We ran the full suite twice in sequence with the same code, harness
          versions and checks. {SUITE.verified.matched.toLocaleString("en")} verdicts
          matched and {SUITE.verified.unstable.toLocaleString("en")} were unstable.
          We compare results and descriptive labels, not timings or diagnostic text.
          If any case in a variant disagrees, that harness's cell is
          <strong>unstable</strong>. Open it to see both observations. It counts
          toward neither scores nor common coverage.
        </p>
      {/if}
    </div>
  </Section>

  <Section
    title="The spec"
    description="Checks by area in the measured version of the suite."
  >
    <div class="max-w-2xl text-sm">
      <ol class="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {#each SUITE.spec as area (area.number)}
          {@const all = area.sections.flatMap(shownCases)}
          <li class="flex items-baseline gap-2">
            <span class="w-5 shrink-0 font-mono text-xs text-faint">
              {area.number}
            </span>
            <span class="min-w-0 flex-1">{area.title}</span>
            <span class="text-xs text-faint tabular-nums">
              {all.length} checks
            </span>
          </li>
        {/each}
      </ol>
      <p class="mt-4 leading-relaxed text-muted">
        Read the grading rules in <a
          class="link"
          href={`${REPO}/blob/${SUITE.run.commit ?? "main"}/SPEC.md`}
        >
          SPEC.md
        </a>.
      </p>
    </div>
  </Section>

  <Section
    title="API compatibility rules"
    description="The local provider checks selected rules. A pass does not guarantee acceptance by a live provider. Deliberately malformed inputs are judged by their own check."
  >
    <ul class="max-w-2xl space-y-2 text-sm leading-relaxed text-muted">
      {#each RULES as rule (rule)}
        <li class="flex gap-3">
          <i class="mt-2 size-1.5 shrink-0 bg-bar"></i>{rule}
        </li>
      {/each}
    </ul>
  </Section>

  <Section
    title="Four levels"
    description="What an agent must, should or may do, and what is only worth knowing."
  >
    <dl class="grid max-w-2xl gap-5 text-sm">
      {#each LEVELS as { title, description } (title)}
        <div>
          <dt class="font-medium">{title}</dt>
          <dd class="mt-1 leading-relaxed text-muted">{description}</dd>
        </div>
      {/each}
      <div>
        <dt class="font-medium">Not supported</dt>
        <dd class="mt-1 leading-relaxed text-muted">
          The agent or its recipe lacks what the case needs, such as a setting.
          Never a failure.
        </dd>
      </div>
      <div>
        <dt class="font-medium">Not measured</dt>
        <dd class="mt-1 leading-relaxed text-muted">
          The run did not reach what the check judges. Never a failure.
        </dd>
      </div>
    </dl>
  </Section>

  <Section
    title="Cases"
    description="Each variant runs headless on one compatible API and tool route per harness. We prefer the first configured API and MCP. Routes can differ between harnesses."
  >
    <div class="grid max-w-2xl gap-8 text-sm sm:grid-cols-2">
      <div>
        <h3 class="font-medium">Wire APIs</h3>
        <dl class="mt-2 space-y-2">
          {#each APIS as [name, path] (name)}
            <div>
              <dt>{name}</dt>
              <dd class="text-muted">{path}</dd>
            </div>
          {/each}
        </dl>
      </div>
      <div>
        <h3 class="font-medium">Tool sources</h3>
        <dl class="mt-2 space-y-2">
          {#each TOOLS as [name, text] (name)}
            <div>
              <dt>{name}</dt>
              <dd class="leading-relaxed text-muted">{text}</dd>
            </div>
          {/each}
        </dl>
      </div>
    </div>
  </Section>

  <Section
    title="The harnesses"
    description="Each harness runs at a pinned version, in its own pinned image."
  >
    <table class="w-full max-w-2xl text-sm">
      <tbody>
        {#each AGENTS as agent (agent)}
          {@const { version, runs_in } = SUITE.harnesses[agent]!}
          <tr class="border-b border-line last:border-0">
            <td class="py-2 pr-4">
              <Logo id={agent} repository />
            </td>
            <td class="py-2 pr-4 tabular-nums">{version}</td>
            <td
              class="w-full max-w-0 truncate py-2 font-mono text-[12px] text-muted"
              title={runs_in ?? "host"}
            >
              {runs_in ?? "host"}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
    {#if EXCLUDED.length}
      <h3 class="mt-6 text-sm font-medium">Left out of this run</h3>
      <p class="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
        Each harness needs a route for a plain prompt and a working tool call.
        Without one, it is excluded rather than scored.
      </p>
      <table class="mt-2 w-full max-w-2xl text-sm">
        <tbody>
          {#each EXCLUDED as [agent, reason] (agent)}
            <tr class="border-b border-line last:border-0">
              <td class="py-2 pr-4 whitespace-nowrap">
                <Logo id={agent} repository />
              </td>
              <td class="w-full py-2 text-muted">{reason}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </Section>

  <Section
    title="Reproduce the results"
    description="Use the measured commit and pinned images. Run the full suite twice, one run at a time."
  >
    <pre
      class="max-w-2xl overflow-x-auto bg-soft p-4 font-mono text-[12px] leading-relaxed max-sm:-mx-4">uv run python -m harness_suite images
uv run python -m harness_suite run --check all --output results/first
uv run python -m harness_suite run --check all --output results/repeat
uv run python dev/compare.py results/first results/repeat</pre>
    <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
      A harness failure or a difference between runs can return exit code 1.
      Suite errors, incomplete runs and mismatched plans block release. See the <a
        class="link"
        href={`${REPO}/blob/main/docs/running.md`}
      >
        run instructions
      </a>. Results from {RUN_DATE}{#if SUITE.run.commit}, commit
        <a class="font-mono link" href={`${REPO}/commit/${SUITE.run.commit}`}>
          {SUITE.run.commit.slice(0, 7)}
        </a>{/if}.
    </p>
  </Section>
</div>
