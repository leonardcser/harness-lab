// Variation across repeats, for the methodology page.
import { agentsOf, marks, pick, taskRate, type Run, type Stat } from "./data";
import type { FormatName } from "./units";

export type Measure = {
  label: string;
  /** The measure in a sentence, such as "startup time". */
  name: string;
  unit: FormatName;
  stat: (agent: string) => Stat | undefined;
};

export type MeasureGroup = { label: string; measures: Measure[] };

export function workloadMeasures({ summary }: Run): MeasureGroup[] {
  const metric = (
    question: string,
    frontend: string,
    rate: number,
    name: (turns: number) => string,
  ) => {
    const groups = pick(summary, question, frontend, rate);
    return (agent: string) => {
      const group = groups.get(agent);
      return group?.metrics[name(group.turns)];
    };
  };
  const rate = taskRate(summary);
  const lastIdle =
    marks(
      summary.groups.filter((g) => g.question === "idle"),
      "idle_cpu_seconds_after_",
    ).at(-1) ?? 0;
  return [
    {
      label: "Coding task",
      measures: [
        {
          label: "CPU, TUI",
          name: "CPU in the TUI",
          unit: "seconds",
          stat: metric("task", "tui", rate, () => "cpu_seconds"),
        },
        {
          label: "CPU, headless",
          name: "headless CPU",
          unit: "seconds",
          stat: metric("task", "headless", rate, () => "cpu_seconds"),
        },
        {
          label: "Terminal",
          name: "terminal CPU",
          unit: "seconds",
          stat: metric("task", "tui", rate, () => "terminal_cpu_seconds"),
        },
        {
          label: "Peak, headless",
          name: "peak container memory, headless",
          unit: "bytes",
          stat: metric("task", "headless", rate, () => "peak_memory_bytes"),
        },
        {
          label: "Peak, TUI",
          name: "peak container memory, TUI",
          unit: "bytes",
          stat: metric("task", "tui", rate, () => "peak_memory_bytes"),
        },
      ],
    },
    {
      label: "Long session",
      measures: [
        {
          label: "Memory",
          name: "memory in a long session",
          unit: "bytes",
          stat: metric(
            "long-session",
            "tui",
            1000,
            (t) => `pss_bytes_after_${t}`,
          ),
        },
        {
          label: "Disk",
          name: "session data on disk",
          unit: "bytes",
          stat: metric(
            "long-session",
            "tui",
            1000,
            (t) => `session_bytes_after_${t}`,
          ),
        },
      ],
    },
    {
      label: "Idle",
      measures: [
        {
          label: "CPU",
          name: "CPU when idle",
          unit: "seconds",
          stat: metric(
            "idle",
            "tui",
            1000,
            () => `idle_cpu_seconds_after_${lastIdle}`,
          ),
        },
      ],
    },
  ];
}

/** The width of a result's range, as a share of its median. */
export const spread = (stat: Stat): number =>
  stat.median === 0 ? 0 : (stat.max - stat.min) / stat.median;

export type Noise = {
  measure: Measure;
  /** The most runs of an agent. */
  runs: number;
  /** The median spread over the agents. */
  typical: number;
  largest: { agent: string; spread: number };
};

/** The spread of each measure with more than one run. */
export function noise(run: Run): Noise[] {
  return workloadMeasures(run)
    .flatMap((g) => g.measures)
    .flatMap((measure) => {
      const spreads = agentsOf(run.manifest)
        .flatMap((agent) => {
          const stat = measure.stat(agent);
          return stat && stat.n > 1 ? [{ agent, spread: spread(stat) }] : [];
        })
        .sort((a, b) => a.spread - b.spread);
      const largest = spreads.at(-1);
      if (!largest) return [];
      const typical = spreads[Math.floor((spreads.length - 1) / 2)]!.spread;
      const runs = Math.max(
        ...agentsOf(run.manifest).map((a) => measure.stat(a)?.n ?? 0),
      );
      return [{ measure, runs, typical, largest }];
    });
}

/** The fewest and the most runs behind a result. */
export function repeats({ summary }: Run): { fewest: number; most: number } {
  const counts = summary.groups
    .filter((g) => g.question === "task")
    .map((g) => g.metrics.cpu_seconds!.n);
  return { fewest: Math.min(...counts), most: Math.max(...counts) };
}

/** The most time, in seconds, that the hypervisor took from an agent's CPUs
 * in any case of the run. */
export const steal = ({ summary }: Run): number =>
  Math.max(0, ...summary.groups.map((g) => g.metrics.steal_seconds?.max ?? 0));
