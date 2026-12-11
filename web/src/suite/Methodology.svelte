<script lang="ts">
  import Logo from "../ui/Logo.svelte";
  import Section from "../ui/Section.svelte";
  import { href } from "../lib/route";
  import { SUITE_REPO as REPO } from "../lib/site";
  import { AGENTS, LEVELS, RUN_DATE, SUITE, shownCases } from "./suite";

  const APIS = [
    ["Chat Completions", "OpenAI's /v1/chat/completions"],
    ["Responses", "OpenAI's /v1/responses"],
    ["Anthropic Messages", "Anthropic's /v1/messages"],
  ];
  const TOOLS = [
    [
      "MCP tool",
      "The suite's tool, served over MCP. Every agent loads it the same way.",
    ],
    [
      "Own tool",
      "The agent's own shell tool, which runs the suite's tool as a command.",
    ],
    ["No tool", "For checks of plain text, such as a stream that stops."],
  ];
  const FRONTENDS = [
    ["Headless", "One prompt per run, as scripts and CI use the agent."],
    [
      "TUI",
      "The interactive UI in a 120 × 40 terminal. The suite types, presses keys and reads the screen.",
    ],
  ];
  const RULES = [
    "Each tool call gets a result in the next message, and each result answers a call.",
    "Anthropic tool call IDs are unique and tool results come first in their message.",
    "Anthropic thinking and redacted_thinking blocks in a tool loop come back unchanged and in order, with their signatures.",
    "Responses reasoning items come back with their encrypted content.",
    "Chat reasoning_content in a tool loop comes back as it came, as DeepSeek, Kimi, GLM and MiniMax require.",
    "Tool names match the API's pattern and Anthropic's are unique, Anthropic allows at most four cache breakpoints, and text blocks are not empty.",
  ];
  const code =
    "rounded-sm bg-soft px-1 py-0.5 font-mono text-[12px] text-fg whitespace-nowrap";
</script>

<div class="max-w-3xl">
  <h1 class="text-3xl font-semibold tracking-tight">How the suite works</h1>
  <p class="mt-4 leading-relaxed text-muted">
    The suite is the model provider. A script says what the model replies. The
    suite looks only at the requests the agent sends and the tool calls that
    really run.
  </p>
</div>

<div class="mt-10">
  <Section
    title="A scripted model"
    description="Each scenario is a script and the checks that judge it."
  >
    <div class="max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
      <p>
        A step can call a tool, send text or reasoning, fail with an HTTP error,
        or stream with a fault. A scenario can start the agent again to continue
        a session, switch the API, press Ctrl-C, or kill it. One run can feed
        several checks.
      </p>
      <p>
        Side requests, such as for a title or a summary, get a neutral reply
        that keeps every fact.
      </p>
      <p>
        The suite's tool logs each run, so the suite knows what ran, how often
        and for how long. As a command it can behave as real ones do: be killed,
        read its input, print bytes that are not UTF-8, or leave a child behind.
        As an MCP server it takes a profile per case, such as an older protocol
        version, paged tools or its own requests to the agent.
      </p>
    </div>
  </Section>

  <Section
    title="The spec"
    description="Every case comes from one numbered spec: what the suite checks and what it will check."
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
              {all.filter((c) => c.status === "done").length} of {all.length}
            </span>
          </li>
        {/each}
      </ol>
      <p class="mt-4 leading-relaxed text-muted">
        Cases checked, of all cases in the area. Read the spec in <a
          class="link"
          href={`${REPO}/blob/main/SPEC.md`}
        >
          SPEC.md
        </a>.
      </p>
    </div>
  </Section>

  <Section
    title="Real API rules"
    description="The fake provider rejects what the real API would reject. A request that breaks a rule fails request.valid, which every case feeds, except a case that provokes such a request on purpose: its own check judges it."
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
    description="A scenario runs once per wire API the agent supports, per tool source, and per frontend. Each is a case."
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
      <div class="sm:col-span-2">
        <h3 class="font-medium">Frontends</h3>
        <p class="mt-1 leading-relaxed text-muted">
          The subject of a case decides where it runs. The agent loop runs
          headless. What only a person at the keyboard does runs in the TUI.
          User actions, such as Ctrl-C or continuing a session, run on both. A
          TUI tag marks a different answer.
        </p>
        <dl class="mt-2 space-y-2">
          {#each FRONTENDS as [name, text] (name)}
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
    description="Each harness runs at a pinned version, in the image that the resource bench builds."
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
    <p class="mt-4 text-sm text-muted">
      The <a class="link" href={href("bench")}>harness resource bench</a> measures
      the CPU, memory and disk use of the same harnesses.
    </p>
  </Section>

  <Section
    title="Add a harness"
    description="One TOML file connects a harness to the suite."
  >
    <div class="max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
      <p>
        <code class={code}>harnesses/NAME.toml</code> gives the command, the provider
        URL per API, the MCP config, the agent's own tools and how to start its TUI.
        It must not change the agent's policies, such as retries.
      </p>
      <p>
        See the <a class="link" href={`${REPO}#add-a-harness`}>README</a> for every
        field.
      </p>
    </div>
  </Section>

  <Section
    title="Run it yourself"
    description="With uv, Python 3.11 or newer, and podman."
  >
    <pre
      class="max-w-2xl overflow-x-auto bg-soft p-4 font-mono text-[12px] leading-relaxed max-sm:-mx-4">uv run python -m harness_suite run --quick --harness NAME
uv run python -m harness_suite run --output results/ID
uv run python -m harness_suite report results/ID --details
uv run python -m harness_suite export results/ID ID.json</pre>
    <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
      For a new agent, start with <code class={code}>--quick</code>: each
      required check once, headless, in about a minute, then a list of what to
      fix first.
    </p>
    <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
      Each case keeps its requests, replies, tool runs and output. This page
      shows the run of {RUN_DATE}{#if SUITE.run.commit}, from commit
        <a class="font-mono link" href={`${REPO}/commit/${SUITE.run.commit}`}>
          {SUITE.run.commit.slice(0, 7)}
        </a>{/if}.
    </p>
  </Section>
</div>
