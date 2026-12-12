import { no, some, yes, type Review } from "../features";

export default {
  version: "1.63.0",
  month: "2026-12",
  source: "https://github.com/aaif-goose/goose/tree/v1.63.0",
  cells: {
    language: yes(
      "Rust",
      "The CLI and agent backend are Rust; the desktop app is separate.",
    ),
    nativeBinary: yes(),
    license: yes("Apache-2.0"),
    windows: yes(),
    models: yes(
      "Multiple providers",
      "Local and remote providers are documented upstream.",
    ),
    localModels: yes(
      "In-process",
      "Supported local models can run without a separate inference server.",
    ),
    sessionData: yes("SQLite"),
    ephemeralSessions: yes(
      "--no-session",
      "Runs without creating or storing a session file.",
    ),
    transcriptSearch: yes(
      "Desktop",
      "Search within the current session or across sessions with Ctrl+F.",
    ),
    rewind: some(
      "Desktop edit",
      "Editing an earlier message in place drops everything after it. Fork Session keeps the original.",
    ),
    whileItWorks: some(
      "Desktop",
      "Enter queues a message for after the turn. Send now on a queued message steers the running turn (acpSteerSession). The CLI has no queue.",
    ),
    planMode: no(
      "The modes are auto, approve and smart_approve. No plan mode.",
    ),
    sideQuestion: no(
      "The CLI slash commands and the desktop app have no side chat.",
    ),
    goals: yes(
      "/goal",
      "The agent verifies the goal is met before it finishes. /grind keeps it working until max_turns.",
    ),
    backgroundShells: no(
      "The developer shell tool runs commands to completion.",
    ),
    worktrees: some(
      "Switch only",
      "The desktop directory picker lists existing git worktrees. goose cannot create one.",
    ),
    diffViewer: no(
      "Neither the CLI nor the desktop app shows working tree changes.",
    ),
    memory: some(
      "Opt-in",
      "The Memory extension adds remember_memory and retrieve_memories, and is disabled by default.",
    ),
    webSearch: some(
      "Skill",
      "A built-in web-search skill runs DuckDuckGo, Tavily or SearXNG through the shell. It needs uv installed. There is no search tool.",
    ),
    webFetch: no(
      "The developer extension has write, edit, shell, tree and read_image. No fetch tool.",
    ),
    languageServers: no(),
    osSandbox: no(),
    vimMode: some(
      "CLI",
      "EDIT_MODE=vi switches the rustyline prompt to vi keybindings. The desktop app has none.",
    ),
    screen: some(
      "Inline",
      "The CLI prints into the scrollback with rustyline. No full screen mode.",
    ),
    notifications: some(
      "Desktop",
      "The desktop app notifies when a turn ends in an unfocused window (setting, on by default). The CLI rings the bell only with GOOSE_CLI_BELL=true.",
    ),
    customThemes: some(
      "Code only",
      "GOOSE_CLI_LIGHT_THEME and GOOSE_CLI_DARK_THEME accept any bat theme. Only syntax highlighting changes.",
    ),
    diagrams: some(
      "Desktop",
      "The autovisualiser extension renders Mermaid diagrams in the desktop app, not in the terminal.",
    ),
    voiceInput: yes(
      "Desktop",
      "Dictation with a local whisper model, ElevenLabs, Groq or OpenAI.",
    ),
    latexMath: yes("Desktop", "Rendered with KaTeX."),
    asksFirst: some(
      "Mode-dependent",
      "Approval modes are auto (default), approve (every tool call) and smart_approve (sensitive calls only).",
    ),
    subagents: yes(
      "Subagents",
      "goose delegates tasks to independent subagents, on request or on its own in autonomous mode.",
    ),
    plugins: yes(
      "Extensions, plugins",
      "Built-in extensions, MCP servers, and plugin packages that bundle skills and hooks.",
    ),
    hooks: yes(
      "Plugin hooks",
      "Shell commands run on lifecycle events, following the Open Plugins hooks specification.",
    ),
    sdk: yes(
      "Rust, ACP",
      "The reusable Rust components are published as oi-kit. The CLI also runs as an ACP subprocess.",
    ),
    editors: yes("ACP"),
    desktopOrWeb: yes("Desktop"),
  },
} satisfies Review;
