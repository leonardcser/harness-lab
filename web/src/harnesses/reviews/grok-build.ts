import { yes, type Review } from "../features";

export default {
  version: "1.0.112",
  month: "2026-12",
  source: "https://x.ai/cli/grok-1.0.112-linux-x86_64",
  cells: {
    language: yes(
      "Rust",
      "The public repository is a periodic source snapshot, not a release tag.",
    ),
    nativeBinary: yes(),
    license: yes("Apache-2.0", "License of the public Grok Build source."),
    windows: yes("Native", "Windows installer and executable."),
    models: yes(
      "Multiple providers",
      "Chat Completions, Responses and Anthropic Messages endpoints.",
    ),
    localModels: yes(
      "Custom endpoint",
      "Set base_url on a model in ~/.grok/config.toml.",
    ),
    sessionData: yes(
      "JSONL",
      "Separate streams for updates, chat history and rewind points.",
    ),
    rewind: yes("/rewind"),
    whileItWorks: yes("Both", "Queue follow-ups or steer the current turn."),
    sideQuestion: yes("/btw"),
    planMode: yes("Plan", "Select with Shift+Tab or --permission-mode plan."),
    goals: yes("/goal", "Supports pause, resume and a token budget."),
    worktrees: yes(
      "Subagents",
      "Set isolation to worktree when spawning a subagent.",
    ),
    memory: yes(),
    subagents: yes("spawn_subagent"),
    webSearch: yes("Yes", "Availability depends on the provider."),
    backgroundShells: yes(
      "Yes",
      "Use get_command_or_subagent_output to check a running command.",
    ),
    asksFirst: yes("Permissions", "Use --always-approve to skip prompts."),
    osSandbox: yes(
      "Profiles",
      "Select a filesystem and network profile with --sandbox.",
    ),
    plugins: yes(),
    hooks: yes(),
    editors: yes("ACP", "grok agent stdio"),
    vimMode: yes("Scrollback", "Toggle with /vim-mode."),
    screen: yes("Full screen"),
  },
} satisfies Review;
