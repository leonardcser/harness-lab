import { no, some, yes, type Review } from "../features";

export default {
  version: "2026.12.10-bbb5732",
  month: "2026-12",
  source:
    "https://downloads.cursor.com/lab/2026.12.10-bbb5732/linux/x64/agent-cli-package.tar.gz",
  cells: {
    language: yes("JavaScript, Node.js", "The Linux package bundles Node.js."),
    nativeBinary: no("The CLI runs JavaScript with a bundled runtime."),
    license: yes("Proprietary"),
    windows: yes("Windows x64", "Cursor publishes a Windows x64 ZIP archive."),
    models: yes(
      "Multiple providers",
      "This review covers the standard Cursor Agent. Suite and Resources use Cursor Agent Local, a separate CLI that accepts a local model endpoint.",
    ),
    localModels: some(
      "Separate CLI",
      "Only cursor-agent-local accepts --base-url. The standard agent's --endpoint points to the Cursor service, not a model provider.",
    ),
    sessionData: yes("SQLite", "Each chat has its own store.db."),
    rewind: yes(
      "/rewind",
      "Enable Rewind in settings to return to an earlier message.",
    ),
    whileItWorks: yes(
      "Steering",
      "Enable Steering to send follow-ups into the active turn.",
    ),
    sideQuestion: yes(
      "/btw",
      "Side questions stay out of the main chat history.",
    ),
    planMode: yes("--plan", "Read-only planning before edits."),
    goals: yes("/goal", "Continue working toward an objective while idle."),
    worktrees: yes(
      "--worktree",
      "Start the agent in an isolated Git worktree.",
    ),
    subagents: yes(),
    webSearch: yes(),
    webFetch: yes(),
    asksFirst: yes(
      "Commands",
      "Use --force to allow commands unless explicitly denied.",
    ),
    osSandbox: yes("--sandbox", "Use --sandbox enabled to sandbox commands."),
    plugins: yes("Marketplace", "Also loads local plugins with --plugin-dir."),
    hooks: yes("Yes", "Includes beforeShellExecution and beforeMCPExecution."),
    editors: yes("Cursor"),
    vimMode: yes("Prompt", "Toggle Vim keys for text input with /vim."),
    notifications: yes(
      "Terminal",
      "When a turn finishes or the agent needs input.",
    ),
  },
} satisfies Review;
