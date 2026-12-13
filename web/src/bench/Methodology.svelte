<script lang="ts">
  import Kinds from "./charts/Kinds.svelte";
  import {
    CLOCK_GHZ,
    PROFILE as profile,
    QUICK,
    RUN as run,
    type Profile,
  } from "./data";
  import { nameOf } from "../lib/harnesses";
  import { count, percent, seconds } from "../lib/format";
  import { noise, repeats, spread, steal } from "./measures";
  import { BENCH_REPO as REPO } from "../lib/site";
  import Section from "../ui/Section.svelte";

  const calls = (profile: Profile, p: number) =>
    Math.round(profile.turn.calls[profile.points.indexOf(p)]!);
  const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const { fewest, most } = repeats(run);
  const RUNS = fewest === most ? `${most}` : `${fewest} to ${most}`;
  const NOISE = noise(run);
  // Files of the repository at the code that measured the run, so a later move
  // cannot break a frozen page
  const CODE = `${REPO}/blob/${run.manifest.commit ?? "main"}`;
  const CANARY = run.summary.canary;
  const QUESTIONS = [
    [
      "TUI startup",
      "Time from launch until a typed key shows on screen, with a warm file cache. At the first launch in a new home folder, and at a later launch, with the opencode and codex servers still running.",
    ],
    [
      "Headless time to first request",
      "Time from launch until the first request reaches the local model. Quick runs pair a cold launch after file cache eviction with a warm launch of the same harness. Both use the same short prompt and fresh configured home folders. Neither waits for a model reply.",
    ],
    [
      "Memory at start",
      "Memory once the agent settles after its first request, with a cold file cache.",
    ],
    [
      "Disk use",
      "Installed size includes dependencies added to /root, /usr, /opt, /etc and /var/lib/dpkg above the base image. The second segment shows median growth in the configured home folder after the first TUI launch and exit. Without a complete TUI measurement, only installed size is shown.",
    ],
    [
      "Coding task",
      "CPU time for one task with 24 tool calls, with and without the TUI. The model streams at 30 to 1,000 tokens per second.",
    ],
    [
      "Peak container memory",
      "We compare headless and TUI runs of the same coding task at the same streaming speed. The difference is the TUI median minus the headless median, not the memory of the interface alone.",
    ],
    [
      "Long session",
      "Memory, CPU time per turn and session data on disk, over 64 turns. Each agent compacts its history in its own way.",
    ],
    [
      "New sessions",
      "Memory over 16 sessions in one process, each started with the agent's new-session command.",
    ],
    [
      "Idle",
      "CPU time and memory during 5 minutes without input, after a task.",
    ],
    [
      "Quit",
      "Time from pressing Enter on /quit until the agent's process exits, at startup, after the coding task and after the long session. The agent must exit with status 0.",
    ],
  ];
  const CONTROLS = [
    [
      "Reserved cores",
      "While the benchmark VM runs, the host kernel takes its cores away from all other work. Each virtual CPU runs on one fixed host thread, and hardware interrupts go to other cores.",
    ],
    [
      "Fixed clock",
      `The reserved cores run at ${CLOCK_GHZ} GHz, the base clock of the CPU, so boost cannot change the speed between runs.`,
    ],
    [
      "One at a time",
      "One case runs at a time, on two cores. The benchmark runs on a third core. In a test, four neighbours on the same cores made the agents use 6% to 8% more CPU time.",
    ],
    [
      "Same start",
      "Each case starts a fixed version in a new container. TUI startup measures a first and a later launch. Each quick headless launch has a fresh home. Coding workloads use a home prepared by a first TUI launch.",
    ],
    [
      "Same work",
      `A fixed seed generates the work. Launches repeat 10 times and coding tasks ${RUNS} times. Each repeat shuffles the order of the agents.`,
    ],
    [
      "Checked work",
      "The full run checks every tool result and stops on failure. Quick runs continue with independent measurements. A startup result needs every planned repeat to succeed. Missing results do not imply a feature is unsupported.",
    ],
  ];
  // The cores of the host, in two groups that each have their own L3 cache.
  const HOST_CORES = 6;
  const BENCH_CORES = ["benchmark", "agent", "agent", "free", "free", "free"];
</script>

{#snippet box(title: string, text: string)}
  <div class="border border-line bg-bg px-3 py-2.5">
    <div class="text-sm font-medium">{title}</div>
    <div class="mt-1 text-xs leading-relaxed text-muted">{text}</div>
  </div>
{/snippet}

{#snippet arrows(forward: string, back: string)}
  <div class="text-center text-xs leading-tight text-muted">
    <div>{forward}</div>
    <div class="text-faint">
      <span class="sm:hidden">↓ ↑</span><span class="hidden sm:inline">
        ⟶<br />⟵
      </span>
    </div>
    <div>{back}</div>
  </div>
{/snippet}

{#snippet definitions(items: string[][])}
  <dl class="max-w-2xl divide-y divide-line text-sm">
    {#each items as [name, what] (name)}
      <div class="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr] sm:gap-4">
        <dt class="font-medium">{name}</dt>
        <dd class="leading-relaxed text-muted">{what}</dd>
      </div>
    {/each}
  </dl>
{/snippet}

<div class="max-w-3xl">
  <h1 class="text-3xl font-semibold tracking-tight">How the bench works</h1>
  <p class="mt-4 leading-relaxed text-muted">
    Quick runs measure launch costs and install size. Full runs measure a fixed
    coding workload separately. Neither run grades the answers.
  </p>
</div>

<div class="mt-14">
  <Section title="How a run works" description="One case, from the inside.">
    <figure class="max-w-2xl">
      <div
        class="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_5rem_minmax(0,2fr)]"
      >
        {@render box(
          "Scripted model",
          "Asks for the next tool call and checks each result.",
        )}
        {@render arrows("tool call", "result")}
        <div class="border border-dashed border-faint p-3">
          <div class="mb-2.5 text-xs text-faint">
            Container with 2 CPU cores and 4 GiB
          </div>
          <div
            class="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)]"
          >
            {@render box("Harness", "The real harness, with its own tools.")}
            {@render arrows("runs", "output")}
            {@render box("Workspace", "Files and commands that the calls use.")}
          </div>
        </div>
      </div>
    </figure>
    <p class="mt-6 max-w-2xl text-sm leading-relaxed">
      The model is a small local server that replies like a real provider, with
      one tool call per reply. From outside the container, the host reads its
      CPU time and memory every 100 ms. At checkpoints we measure PSS, which
      divides shared pages among the processes using them. For the task peak we
      read the kernel's <code>memory.peak</code> counter, which includes startup and
      file cache charged to the container. Pages already charged elsewhere may not
      count, so this peak can be lower than a PSS reading.
    </p>
  </Section>

  <Section
    title="Questions"
    description="What each part of the results measures."
  >
    {@render definitions(QUESTIONS)}
  </Section>

  <Section
    title="Controls"
    description="The same conditions for every agent and every run."
  >
    <figure class="max-w-2xl">
      <div class="grid gap-3 sm:grid-cols-2">
        <div class="border border-dashed border-faint p-3">
          <div class="text-sm font-medium">Other work</div>
          <div class="mt-0.5 text-xs text-muted">
            The host and the other VMs
          </div>
          <div class="mt-3 grid grid-cols-6 gap-1">
            {#each { length: HOST_CORES }, i (i)}
              <div class="aspect-square border border-line bg-soft"></div>
            {/each}
          </div>
        </div>
        <div class="border border-accent p-3">
          <div class="text-sm font-medium">Benchmark VM</div>
          <div class="mt-0.5 text-xs text-muted">
            Reserved cores with their own L3 cache
          </div>
          <div class="mt-3 grid grid-cols-6 gap-1">
            {#each BENCH_CORES as role, i (i)}
              <div
                class={[
                  "aspect-square border",
                  role === "agent" && "border-accent bg-accent",
                  role === "benchmark" && "border-faint bg-faint",
                  role === "free" && "border-faint",
                ]}
                title={role}
              ></div>
            {/each}
          </div>
        </div>
      </div>
      <figcaption
        class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs leading-relaxed text-muted"
      >
        <span>Each square is one physical core of the host.</span>
        <span class="flex gap-x-4">
          <span class="flex items-center gap-1.5">
            <i class="inline-block size-2.5 bg-accent"></i>Agent
          </span>
          <span class="flex items-center gap-1.5">
            <i class="inline-block size-2.5 bg-faint"></i>Benchmark
          </span>
          <span class="flex items-center gap-1.5">
            <i class="inline-block size-2.5 border border-faint"></i>Kept free
          </span>
        </span>
      </figcaption>
    </figure>
    <div class="mt-8">{@render definitions(CONTROLS)}</div>
    <p class="mt-4 max-w-2xl text-xs leading-relaxed text-muted">
      The host hook that reserves the cores is in
      <a href="{CODE}/bench/proxmox/bench-isolate" class="link">
        bench/proxmox
      </a>.
    </p>
  </Section>

  <Section
    title="Noise"
    description="How much the repeats of a coding workload differ."
  >
    <p class="max-w-2xl text-sm leading-relaxed">
      Spread is the range of the runs, as a share of their median. CPU time of
      real work varies little. Short and idle times vary more, because a few
      wake-ups are a large share of them. The hypervisor took at most {seconds(
        steal(run),
      )} from the agent's cores in any case.
      {#if CANARY}
        A fixed CPU job before every case took {seconds(CANARY.median)}.
        {#if CANARY.p95}
          In 95% of the {CANARY.n} cases it took at most {percent(
            (CANARY.p95 / CANARY.median - 1) * 100,
          )} longer, and {percent((CANARY.max / CANARY.median - 1) * 100)} longer
          in the slowest.
        {:else}
          Its spread over the {CANARY.n} cases of the run was {percent(
            spread(CANARY) * 100,
          )}.
        {/if}
      {/if}
    </p>
    <table class="mt-6 w-full max-w-2xl text-sm tabular-nums">
      <thead>
        <tr class="border-b border-line text-xs text-muted">
          <th class="py-2 pr-4 text-left font-normal">Result</th>
          <th class="py-2 pr-4 text-right font-normal">Runs</th>
          <th class="py-2 pr-4 text-right font-normal">Typical spread</th>
          <th class="py-2 text-right font-normal">Largest spread</th>
        </tr>
      </thead>
      <tbody>
        {#each NOISE as row (row.measure.name)}
          <tr class="border-b border-line last:border-0">
            <td class="py-2.5 pr-4">{sentence(row.measure.name)}</td>
            <td class="py-2.5 pr-4 text-right">{row.runs}</td>
            <td class="py-2.5 pr-4 text-right">{percent(row.typical * 100)}</td>
            <td class="py-2.5 text-right whitespace-nowrap">
              {percent(row.largest.spread * 100)}
              <span class="text-xs text-faint">
                {nameOf(row.largest.agent)}
              </span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
    <p class="mt-4 max-w-2xl text-xs leading-relaxed text-muted">
      Typical is the median over the full run's agents. The range describes
      variation across repeats, not a confidence interval. Small differences
      between medians may just be noise.
    </p>
  </Section>

  <Section
    title="Workload"
    description="Generated work with the shape of real sessions."
  >
    <p class="max-w-2xl text-sm leading-relaxed">
      I measured {count(profile.source.turns)} turns and {count(
        profile.source.steps,
      )} tool calls from my own coding sessions. The benchmark keeps only their shape:
      tool calls per turn, tool kinds and sizes, but no text. Half of the turns make
      {calls(profile, 0.5)} tool calls or fewer, one in ten makes {calls(
        profile,
        0.9,
      )} or more, and the largest 1% make {calls(profile, 0.99)} or more.
    </p>
    <figure class="mt-8 max-w-2xl">
      <h3 class="mb-3 text-sm font-medium">Tool calls by kind</h3>
      <Kinds {profile} />
      <figcaption class="mt-3 text-xs leading-relaxed text-muted">
        Typical size is the median. For shell, read and search, it is the size
        of the result. For edit and write, it is the size of the change.
      </figcaption>
    </figure>
  </Section>

  <Section title="Causes" description="Where the Why under a chart comes from.">
    <p class="max-w-2xl text-sm leading-relaxed">
      The causes come from separate runs with profilers, never the timed runs:
      perf for CPU time, strace for timers, and the files that the agent saves.
      We only show explanations reviewed for the measured workload run. For
      closed-source harnesses the evidence comes from traces only.
      <a href="{CODE}/RELEASE.md#recipes" class="link">RELEASE.md</a> tells how to
      find each cause again.
    </p>
  </Section>

  <Section title="Limits" description="What these numbers do not tell you.">
    <ul
      class="max-w-2xl list-disc space-y-2 pl-5 text-sm leading-relaxed marker:text-faint"
    >
      <li>
        Nothing about the quality of answers, because the model is scripted.
      </li>
      <li>
        The workload comes from my own sessions. Its text is filler, and real
        code and Markdown can cost more to render.
      </li>
      <li>
        The model makes one tool call per reply. Real models sometimes make
        several at once.
      </li>
      <li>One Linux machine and one version of each agent.</li>
      <li>
        I wrote the benchmark, and I also build smelt. The setup of each agent
        is in the <a href={REPO} class="link">repository</a>. If one is set up
        unfairly, please open an issue.
      </li>
    </ul>
  </Section>
</div>

<p class="border-t border-line pt-6 text-xs leading-relaxed text-muted">
  {#if QUICK?.manifest.commit}
    Startup and installation were measured at
    <a href="{REPO}/tree/{QUICK.manifest.commit}/bench" class="font-mono link">
      {QUICK.manifest.commit.slice(0, 7)}
    </a>.
  {/if}
  {#if run.manifest.commit}
    The coding workload was measured at
    <a href="{REPO}/tree/{run.manifest.commit}/bench" class="font-mono link">
      {run.manifest.commit.slice(0, 7)}
    </a>.
  {/if}
  The
  <a href="{CODE}/bench/README.md" class="link">benchmark README</a> has the full
  details, such as how results are checked and how the cost of the terminal is measured.
</p>
