import { no, some, yes, type Review } from "../features";

export default {
  version: "0.1.18",
  month: "2026-12",
  source: "https://github.com/XiaomiMiMo/MiMo-Code/tree/v0.1.18",
  cells: {
    // At a glance
    language: yes("TypeScript, Bun"),
    nativeBinary: no("The standalone CLI bundles Bun."),
    license: yes("MIT"),
    windows: yes(),
    models: yes(
      "MiMo, custom",
      "The TUI accepts custom OpenAI-compatible providers.",
    ),
    localModels: yes(
      "OpenAI-compatible",
      "Custom providers can point the OpenAI-compatible adapter at a local server.",
    ),
    tools: some(
      "Varies",
      "The tool registry filters built-ins by model and agent mode.",
    ),
    sessionData: yes("SQLite"),

    // Sessions
    ephemeralSessions: no(
      "No flag or config for unsaved sessions found in the CLI source.",
    ),
    rewind: yes(
      "/undo",
      "Reverts the last message and restores file edits from a snapshot. /redo undoes it. /timeline and /fork pick an earlier message.",
    ),
    whileItWorks: yes(
      "Steer",
      "A message sent mid-turn is picked up by the run loop at its next step.",
    ),
    sideQuestion: yes(
      "/btw",
      "A read-only answer in a dialog that never enters the conversation.",
    ),

    // Workflow
    planMode: yes("Plan / Build"),
    goals: yes(
      "/goal",
      "A separate model checks the stopping condition before the session finishes.",
    ),
    worktrees: yes(
      "Yes",
      "The TUI has a worktree dialog for creating and switching worktrees.",
    ),
    codeReview: yes(
      "/review",
      "Reviews uncommitted changes by default, or a commit, branch or PR.",
    ),
    memory: yes(
      "SQLite FTS5",
      "Project knowledge and checkpoint state can be injected when a session resumes.",
    ),

    // Agent
    subagents: yes(
      "Built in",
      "The main agent can create and track parallel subagents.",
    ),
    webSearch: some(
      "Opt-in",
      "The built-in tool needs MIMOCODE_ENABLE_EXA=1. Otherwise add a search MCP server.",
    ),
    webFetch: yes(),
    languageServers: some(
      "Diagnostics",
      "Edits report LSP errors back to the model. The navigation tool is experimental and off by default.",
    ),
    backgroundShells: no(
      "The bash tool has no background mode and no tool to read or stop a running process.",
    ),

    // Safety
    osSandbox: no(
      "No seatbelt, bubblewrap, landlock or similar sandbox found in the source.",
    ),

    // Extending
    plugins: yes("Yes", "Plugins can add tools and hook into tool calls."),
    hotReload: some(
      "Hook files",
      "Hook files reload when they change on disk. Other plugins need a restart.",
    ),
    pluginUi: yes(
      "TUI plugins",
      "The TUI plugin API registers routes and commands and fills interface slots.",
    ),
    hooks: yes(
      "Plugin hooks",
      "Plugins run code before and after tool calls. There is no shell-command hook config.",
    ),
    sdk: yes("TypeScript", "The @mimo-ai/sdk package."),

    // Interface
    editors: yes(
      "ACP",
      "mimo acp serves editors that speak the Agent Client Protocol.",
    ),
    desktopOrWeb: yes(
      "Both",
      "mimo web serves a web UI. A separate desktop app uses MiMo Code as its engine.",
    ),
    vimMode: no("No vim input mode found in the TUI source."),
    voiceInput: yes(
      "/voice",
      "Streaming speech input needs sox and a MiMo login or a compatible provider.",
    ),
    nextPrompt: yes(
      "Ghost text",
      "After a turn ends, the predicted next prompt shows in the empty input. Tab accepts it.",
    ),
    customThemes: yes(
      "JSON files",
      "Loads themes/*.json from config directories.",
    ),
    latexMath: no("No LaTeX or math rendering found in the TUI source."),
    diagrams: no("No Mermaid or diagram rendering found in the TUI source."),
  },
} satisfies Review;
