import { yes, type Review } from "../features";

export default {
  version: "1.0.125",
  month: "2026-12",
  source: "https://www.npmjs.com/package/@github/copilot/v/1.0.125",
  cells: {
    license: yes("Proprietary", "GitHub Copilot CLI License."),
    windows: yes("Native installer"),
    models: yes(
      "Multiple providers",
      "Use GitHub-hosted models or configure your own provider.",
    ),
    localModels: yes(
      "Custom endpoint",
      "COPILOT_PROVIDER_BASE_URL supports local inference without a GitHub login.",
    ),
    rewind: yes("/rewind", "Restore an earlier turn and its file changes."),
    whileItWorks: yes(
      "Both",
      "Queue a follow-up or steer the current conversation.",
    ),
    sideQuestion: yes("/btw"),
    planMode: yes("--plan"),
    goals: yes("/goal", "Set an objective in Autopilot mode."),
    worktrees: yes("--worktree"),
    subagents: yes("Task", "Use /subagents to inspect delegated work."),
    webFetch: yes("web_fetch"),
    backgroundShells: yes(
      "Shell sessions",
      "List, read and stop running shell sessions.",
    ),
    asksFirst: yes(
      "Tool permissions",
      "Non-interactive runs deny actions that require confirmation unless allowed.",
    ),
    plugins: yes("CLI plugins"),
    hooks: yes(),
    sdk: yes("Copilot SDK"),
    codeReview: yes("/review"),
  },
} satisfies Review;
