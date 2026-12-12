import { no, some, yes, type Review } from "../features";

export default {
  version: "0.177.3",
  month: "2026-12",
  source: "https://github.com/openai/codex/tree/rust-v0.177.3",
  cells: {
    // At a glance
    language: yes("Rust"),
    nativeBinary: yes(),
    license: yes("Apache-2.0"),
    windows: yes(),
    models: yes(
      "OpenAI, custom",
      "Also supports Amazon Bedrock, Google Cloud Vertex AI and compatible Responses API servers. It no longer supports Chat Completions.",
    ),
    localModels: yes("Ollama, LM Studio"),
    sessionData: yes("JSONL, SQLite"),

    // Sessions
    fullHistory: yes(),
    transcriptSearch: yes(),
    ephemeralSessions: some(
      "Headless",
      "codex exec --ephemeral. The terminal UI always saves the session.",
    ),
    rewind: some("Chat only"),
    whileItWorks: yes("Both", "Enter steers. Tab queues."),
    sideQuestion: yes("/side", "Also /btw. It opens a temporary fork."),

    // Workflow
    planMode: yes("Yes", "/plan."),
    goals: yes("/goal", "A goal stops when a usage limit is reached."),
    worktrees: yes("Yes", "/worktree or --worktree."),
    diffViewer: yes("/diff"),
    fileViewer: some(
      "Sidebar",
      "A workspace sidebar lists the files and links of the conversation and opens previews and working tree diffs. It does not browse the whole workspace.",
    ),
    codeReview: yes("/review"),
    memory: some("Opt-in", "Off by default. /memories turns it on."),

    // Agent
    subagents: yes(),
    webSearch: yes(),
    languageServers: no(),
    backgroundShells: yes("Yes", "/ps lists them and /stop stops them."),

    // Safety
    asksFirst: yes(),
    osSandbox: yes(
      "Default",
      "Workspace-write for projects you have marked trusted or untrusted, read-only before that. /permissions can select a named permission profile.",
    ),

    // Extending
    plugins: yes(
      "Bundles",
      "Skills, hooks, MCP servers and apps. Shared in marketplaces.",
    ),
    hotReload: some("Skills", "Changed skill files load without a restart."),
    pluginUi: no(),
    hooks: yes("14 events"),
    sdk: yes("TS, Python"),

    // Interface
    editors: yes("VS Code", "Also forks such as Cursor and Windsurf."),
    desktopOrWeb: yes("Both"),
    vimMode: yes("Prompt"),
    screen: yes(
      "Both",
      "Full screen by default. --no-alt-screen keeps the scrollback.",
    ),
    notifications: yes("Yes", "When the terminal is not in focus."),
    voiceInput: yes("/voice"),
    nextPrompt: no(
      "Answers can name follow-ups, but the terminal shows them as plain text that you cannot pick.",
    ),
    customThemes: some("Syntax only", "Custom .tmTheme files."),
    latexMath: some("Text", "A subset of TeX, as Unicode text."),
    diagrams: yes("Text", "Mermaid diagrams, drawn with text."),
  },
} satisfies Review;
