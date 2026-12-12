import { no, some, yes, type Review } from "../features";

export default {
  version: "3.2.3",
  month: "2026-12",
  source: "https://github.com/mistralai/mistral-vibe/tree/v3.2.3",
  cells: {
    // At a glance
    language: yes(
      "Python, Rust",
      "The terminal client is Rust. The app server and agent code are Python.",
    ),
    nativeBinary: no("The app server needs Python 3.12 or newer."),
    license: yes("Apache-2.0"),
    windows: yes("Via uv"),
    models: yes(
      "Mistral, custom",
      "Use a Mistral account, an API key, or a configured compatible endpoint.",
    ),
    localModels: yes(
      "llama.cpp",
      "A llamacpp provider for a local server on port 8080 is built in.",
    ),
    tools: some(
      "Varies",
      "Shell tools differ between platforms and execution modes. Others include read_file, write_file, edit, grep, task, todo, web_fetch and web_search.",
    ),
    sessionData: yes(
      "Local files",
      "JSONL logs under ~/.vibe/logs/session/ by default.",
    ),

    // Sessions
    transcriptSearch: yes("/find", "Ctrl+/ searches the conversation."),
    ephemeralSessions: some(
      "Config only",
      "Set session_logging.enabled = false in config.toml to stop saving sessions. There is no flag.",
    ),
    rewind: yes(
      "/rewind",
      "Esc Esc or /rewind. It offers to restore the files changed since that message.",
    ),
    whileItWorks: yes(
      "Both",
      "Typed messages queue. Empty Enter or Ctrl+Enter steers the turn with the queued block.",
    ),
    sideQuestion: no("There is no side-question command."),

    // Workflow
    planMode: no(
      "The plan agent and exit_plan_mode tool were removed in 3.0.0.",
    ),
    goals: yes("/goal"),
    worktrees: yes(
      "Managed worktrees",
      "The agent enters a managed git worktree on request. With auto_worktree = true it does so before its first edit.",
    ),
    diffViewer: no(
      "There is no diff command. Diffs show only in edit results.",
    ),
    fileViewer: some(
      "Hover preview",
      "@ completes file names and hovering a file link in the transcript previews its code. There is no file browser.",
    ),
    codeReview: no("There is no review command or bundled review skill."),
    memory: no("The agent does not write notes for later sessions."),

    // Agent
    subagents: yes(
      "Yes",
      "The task tool runs subagents. A read-only explore agent is built in, and you can define your own.",
    ),
    webSearch: yes("Native tool", "Backed by the Mistral Conversations API."),
    webFetch: yes(
      "Local tool",
      "Has SSRF protection and origin-scoped approvals.",
    ),
    languageServers: no("There is no language server support."),
    backgroundShells: yes(
      "Yes",
      "Background process tools are on by default. The tasks panel lists them and shows their output.",
    ),

    // Safety
    asksFirst: some(
      "Configurable",
      "The default policy accepts edits and asks before other sensitive tool calls. Policies are ask, accept-edits, smart-approve and auto-approve.",
    ),
    osSandbox: no(
      "Vibe does not sandbox commands itself. Headless runs can use an external sandbox over an agent socket.",
    ),

    // Extending
    plugins: yes("/plugins"),
    hotReload: yes(
      "Manual",
      "/reload reloads config, agent instructions and skills. /reload-plugins re-pins plugins.",
    ),
    pluginUi: no(
      "Plugins package skills, hooks and MCP servers. Claude plugin themes and monitors are reported as unsupported.",
    ),
    hooks: yes(
      "Yes",
      "Hooks run before and after tool calls, LLM calls and agent turns, and on notifications and session start and end. Manage them with /hooks.",
    ),
    sdk: some("Headless", "vibe -p --output streaming emits JSON events."),

    // Interface
    editors: yes("ACP", "The vibe-acp command serves editors such as Zed."),
    desktopOrWeb: yes(
      "Desktop app",
      "Vibe Desktop runs the same agent as the CLI.",
    ),
    vimMode: yes("Prompt", "Off by default: set vim_keybindings = true."),
    screen: some("Full screen", "It always uses the alternate screen."),
    notifications: yes(
      "Yes",
      "Terminal notifications on approval requests and turn end. On by default.",
    ),
    voiceInput: yes("/voice"),
    nextPrompt: no(
      "The app server can suggest prompts, but the terminal client never asks for them.",
    ),
    customThemes: no("The /theme picker lists built-in themes only."),
    latexMath: yes("Unicode text"),
    diagrams: no("The terminal client does not draw Mermaid diagrams."),
  },
} satisfies Review;
