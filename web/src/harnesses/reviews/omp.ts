import { no, some, tools, yes, type Review } from "../features";

export default {
  version: "19.5.1",
  month: "2026-12",
  source: "https://github.com/can1357/oh-my-pi/tree/v19.5.1",
  cells: {
    // At a glance
    language: yes(
      "TypeScript, Rust",
      "TypeScript on Bun, with about 1,000,000 lines of Rust.",
    ),
    nativeBinary: no(
      "It is a Bun executable with the runtime inside, plus a Rust core.",
    ),
    license: yes("MIT"),
    windows: yes(),
    models: yes(
      "Multiple providers",
      "API keys, subscription logins and any compatible API.",
    ),
    localModels: yes(
      "Yes",
      "Finds Ollama, llama.cpp and LM Studio on its own.",
    ),
    tools: tools(
      "ask",
      "ast_edit",
      "bash",
      "debug",
      "edit",
      "eval",
      "glob",
      "grep",
      "lsp",
      "read",
      "task",
      "todo",
      "wait",
      "web_search",
      "write",
    ),
    sessionData: yes("JSONL"),

    // Sessions
    fullHistory: yes("Yes", "Compactions show as a divider in the transcript."),
    transcriptSearch: yes(
      "Full screen",
      "Alt+/ finds text in the full-screen transcript. Press f in the rewind view to filter the transcript.",
    ),
    ephemeralSessions: yes("--no-session", "Does not save the session."),
    rewind: some(
      "Chat only",
      "Esc Esc or /rewind returns to an earlier message. No file restore was found.",
    ),
    whileItWorks: yes("Both", "Enter steers. Ctrl+Enter queues."),
    sideQuestion: yes("/btw"),

    // Workflow
    planMode: yes("/plan"),
    goals: yes("/goal, /loop"),
    worktrees: yes(
      "Yes",
      "/wt moves the session into a new worktree. Subagents can work in their own worktrees when task isolation is on.",
    ),
    diffViewer: yes("/git", "A split diff viewer with staging and commits."),
    fileViewer: no(),
    codeReview: yes("/review", "Reviewer subagents rank issues from P0 to P3."),
    memory: some("Opt-in", "Off by default. memory.backend turns it on."),

    // Agent
    subagents: yes(),
    webSearch: yes(
      "Yes",
      "Works without an API key through public search engines.",
    ),
    webFetch: yes("Yes", "Through read, which also opens URLs."),
    languageServers: yes(),
    backgroundShells: yes(),

    // Safety
    asksFirst: some(
      "Opt-in",
      "Off by default. tools.approvalMode turns it on.",
    ),
    osSandbox: no(),

    // Extending
    plugins: yes("TypeScript", "Extensions and a plugin marketplace."),
    hotReload: some(
      "/reload-plugins",
      "Reloads skills, commands, agents and MCP servers. Extension hooks and tools need a restart.",
    ),
    pluginUi: yes(),
    hooks: yes("Extensions"),
    sdk: yes(
      "TS, RPC",
      "A TypeScript SDK, and Python, Go and Rust clients for the RPC mode.",
    ),

    // Interface
    editors: yes("ACP", "For example in Zed."),
    desktopOrWeb: some(
      "Web viewer",
      "/collab shares a live session that others can open in a browser.",
    ),
    vimMode: yes("Prompt", "Off by default."),
    screen: yes(
      "Both",
      "Inline by default. Set tui.screen to fullscreen for an alternate-screen transcript.",
    ),
    notifications: yes(),
    voiceInput: some("Opt-in", "Off by default. stt.enabled turns it on."),
    nextPrompt: yes(
      "Yes",
      "On by default. Each finished turn sends one more request over the whole conversation.",
    ),
    customThemes: yes(),
    latexMath: some(
      "Text",
      "As Unicode text, with a 2D layout for display math.",
    ),
    diagrams: yes("Text", "Mermaid diagrams, drawn with text."),
  },
} satisfies Review;
