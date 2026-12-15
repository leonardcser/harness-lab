type Question = "startup" | "start-memory" | "start-warm";
type Case = { id: string; agent: string; question: Question };

const dirs = ["/root", "/usr", "/opt", "/etc", "/var/lib/dpkg"];

export function validateQuick(config: {
  versions: Record<string, string>;
  images: {
    agents: Record<string, { install_dirs: string[]; install_bytes: number }>;
  };
  plan: Case[];
}) {
  const agents = Object.keys(config.versions);
  if (
    !agents.length ||
    agents.length !== Object.keys(config.images.agents).length
  )
    throw new Error("Quick benchmark is missing images");
  for (const agent of agents) {
    const image = config.images.agents[agent];
    if (
      !image ||
      !Number.isFinite(image.install_bytes) ||
      image.install_dirs?.join() !== dirs.join()
    )
      throw new Error(`Invalid install measurement for ${agent}`);
    const questions = config.plan
      .filter((c) => c.agent === agent)
      .map((c) => c.question);
    for (const question of ["start-memory", "start-warm", "startup"]) {
      const n = questions.filter((q) => q === question).length;
      if (n !== 10 && !(question === "startup" && !n))
        throw new Error(`Incomplete ${question} plan for ${agent}`);
    }
  }
}

type Launch = Case & {
  repeat: number;
  rate: number;
  turns: number;
  calls: number;
  checkpoints: number[];
  frontend: string;
};
type Image = {
  agent: string;
  version: string;
  install_command: string;
  executable_sha256: string;
  install_dirs: string[];
  install_bytes: number;
};
type Group = {
  agent: string;
  question: Question;
  frontend: string;
  rate: number;
  turns: number;
  metrics: Record<
    string,
    { n: number; min: number; median: number; max: number }
  >;
};

export function validateSnapshot(
  manifest: {
    commit: string;
    started_utc: string;
    config: {
      versions: Record<string, string>;
      images: { agents: Record<string, Image> };
      plan: Launch[];
      profile: string;
      subset: boolean;
      smoke: boolean;
    };
  },
  summary: {
    planned: number;
    finished: number;
    runs: { id: string; status: string }[];
    groups: Group[];
  },
) {
  const c = manifest.config;
  if (
    c.subset !== false ||
    c.smoke !== false ||
    c.profile !== "quick" ||
    !/^[a-f0-9]{40}$/.test(manifest.commit) ||
    !Number.isFinite(Date.parse(manifest.started_utc)) ||
    summary.planned !== c.plan.length ||
    summary.finished !== summary.planned ||
    summary.runs.length !== summary.planned
  )
    throw new Error(
      "Expected a finished, fleet-wide Quick run from a clean commit",
    );
  validateQuick(c);
  for (const [name, version] of Object.entries(c.versions)) {
    const image = c.images.agents[name]!;
    if (
      !version ||
      image.agent !== name ||
      image.version !== version ||
      !image.install_command.startsWith("RUN ") ||
      !/^[a-f0-9]{64}$/.test(image.executable_sha256)
    )
      throw new Error(`Unverified Quick image: ${name}`);
  }
  const ids = new Set<string>(),
    repeats = new Set<string>(),
    complete = new Map<string, boolean>();
  for (const [i, item] of c.plan.entries()) {
    const { agent, question, repeat, id } = item;
    const run = summary.runs[i],
      before = c.plan[i - 1];
    const key = `${agent}/${question}`,
      sample = `${key}/${repeat}`;
    if (
      !Object.hasOwn(c.versions, agent) ||
      !["startup", "start-memory", "start-warm"].includes(question) ||
      !id ||
      ids.has(id) ||
      repeats.has(sample) ||
      run?.id !== id ||
      !["ok", "failed", "skipped"].includes(run.status) ||
      !Number.isInteger(repeat) ||
      repeat < 0 ||
      repeat >= 10 ||
      item.rate !== 0 ||
      item.turns !== 0 ||
      item.calls !== 0 ||
      item.checkpoints.length ||
      item.frontend !== (question === "startup" ? "tui" : "headless") ||
      (question === "start-warm" &&
        (before?.question !== "start-memory" ||
          before.agent !== agent ||
          before.repeat !== repeat))
    )
      throw new Error(`Invalid Quick sample: ${id}`);
    ids.add(id);
    repeats.add(sample);
    complete.set(key, (complete.get(key) ?? true) && run.status === "ok");
  }
  const metrics = {
    startup: [
      "first_launch_seconds",
      "input_ready_seconds",
      "quit_seconds",
      "first_launch_bytes",
    ],
    "start-memory": ["first_request_seconds", "pss_bytes"],
    "start-warm": ["first_request_seconds"],
  };
  for (const g of summary.groups) {
    const key = `${g.agent}/${g.question}`;
    if (
      !complete.get(key) ||
      g.frontend !== (g.question === "startup" ? "tui" : "headless") ||
      g.rate !== 0 ||
      g.turns !== 0 ||
      metrics[g.question].some((k) => {
        const s = g.metrics[k];
        return (
          !s ||
          s.n !== 10 ||
          ![s.min, s.median, s.max].every(Number.isFinite) ||
          !(0 <= s.min && s.min <= s.median && s.median <= s.max)
        );
      })
    )
      throw new Error(`Invalid Quick group: ${key}`);
    complete.delete(key);
  }
  if ([...complete.values()].some(Boolean))
    throw new Error("Missing Quick group");
}

/** A median of only the successful starts would favor unreliable harnesses.
 * Keep the other measurements for that harness, not the incomplete group. */
export function quickResults(
  plan: Case[],
  runs: { id: string; status: string }[],
  groups: Omit<Case, "id">[],
) {
  const ok = new Set(runs.filter((r) => r.status === "ok").map((r) => r.id));
  const missing = {
    startup: new Set<string>(),
    "start-memory": new Set<string>(),
    "start-warm": new Set<string>(),
  };
  for (const { id, agent, question } of plan) {
    if (ok.has(id)) continue;
    missing[question].add(agent);
    if (question === "start-memory") missing["start-warm"].add(agent);
  }
  return {
    incomplete: {
      startup: [...missing.startup],
      "start-memory": [...missing["start-memory"]],
      "start-warm": [...missing["start-warm"]],
    },
    groups: groups.filter(
      ({ agent, question }) => !missing[question].has(agent),
    ),
  };
}
