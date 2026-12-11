import { no, some, tools, yes, type Review } from "../features";

export default {
  version: "0.0.18",
  month: "2026-11",
  source: "https://github.com/vercel-labs/fx/tree/v0.0.18",
  cells: {
    // At a glance
    language: yes("Zig"),
    nativeBinary: yes(),
    license: yes("Apache-2.0"),
    windows: no(),
    models: yes(
      "Multiple providers",
      "Vercel AI Gateway and Token Pass, ChatGPT and Grok plans, and any Chat Completions, Responses or Anthropic Messages API.",
    ),
    localModels: yes("Yes", "Any Chat Completions server, such as Ollama."),
    tools: tools(
      "ask_user_question",
      "edit_file",
      "glob_files",
      "grep_files",
      "read_file",
      "read_tool_result",
      "shell",
      "subagent",
      "toolbox",
      "web_fetch",
      "write_file",
    ),
    sessionData: yes("JSONL, files"),

    // Sessions
    fullHistory: some("Scrollback", "The terminal keeps the history."),
    transcriptSearch: some("Scrollback", "You search with the terminal."),
    ephemeralSessions: some(
      "Headless",
      "fx ask --no-save. The terminal UI always saves the session.",
    ),
    rewind: some(
      "Chat, undo",
      "/fork goes back to an earlier prompt. /undo reverts the last file change.",
    ),
    whileItWorks: some("Steer", "Enter steers. It has no queue."),
    sideQuestion: no(),

    // Workflow
    planMode: no(),
    goals: no(),
    worktrees: no(),
    diffViewer: no(),
    fileViewer: no(),
    codeReview: no(),
    memory: no(),

    // Agent
    subagents: yes(),
    webSearch: some(
      "Some models",
      "Only for models that support web search, such as through AI Gateway.",
    ),
    webFetch: yes(),
    languageServers: no(),
    backgroundShells: yes(),

    // Safety
    asksFirst: some(
      "Model review",
      "Routine work runs. A model checks the rest. Ask mode asks you.",
    ),
    osSandbox: no(
      "Approved commands run as host subprocesses. Permission review is not OS isolation.",
    ),

    // Extending
    plugins: no("You can use it as a library instead."),
    hotReload: some(
      "MCP settings",
      "Changes to MCP servers apply without a restart. It has no plugins.",
    ),
    pluginUi: no(),
    hooks: no("The library can only watch events."),
    sdk: yes("Node, Wasm"),

    // Interface
    editors: yes("ACP", "Agent Client Protocol, for editors such as Zed."),
    desktopOrWeb: no(),
    vimMode: no(),
    screen: some("Inline"),
    notifications: some(
      "Sounds",
      "Sounds and a terminal bell, but no desktop notification.",
    ),
    voiceInput: no(),
    nextPrompt: no(),
    customThemes: yes("Yes", "Including VS Code themes."),
    latexMath: no(),
    diagrams: no(),
  },
} satisfies Review;
