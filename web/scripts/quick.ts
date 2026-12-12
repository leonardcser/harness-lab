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
