import { no, some, tools, yes, type Review } from "../features";

export default {
  version: "0.0.20",
  month: "2026-12",
  source: "https://github.com/vercel-labs/fx/tree/v0.0.20",
  cells: {
    // At a glance
    language: yes("Zig"),
    nativeBinary: yes(),
    license: yes("Apache-2.0"),
    windows: no(),
    models: yes(
      "Multiple providers",
      "Vercel AI Gateway and Token Pass, ChatGPT, Grok and Google AI Ultra plans, a Gemini API key, and any Chat Completions, Responses or Anthropic Messages API.",
    ),
    localModels: yes("Yes", "Any Chat Completions server, such as Ollama."),
    tools: tools(
      "ask_user_question",
      "edit_file",
      "glob_files",
      "grep_files",
      "install_skill",
      "read_file",
      "read_tool_result",
      "shell",
      "subagent",
      "toolbox",
      "vision",
      "web_fetch",
      "web_search",
      "write_file",
    ),
    sessionData: yes("JSONL, files"),

    // Sessions
    fullHistory: yes(
      "Ctrl+O",
      "Full detail scrolls back through earlier turns, one compaction at a time. Compaction keeps the full text on disk.",
    ),
    transcriptSearch: some("Scrollback", "You search with the terminal."),
    ephemeralSessions: some(
      "Headless",
      "fx ask --no-save. The terminal UI always saves the session.",
    ),
    rewind: some(
      "Chat, undo",
      "/fork goes back to an earlier prompt. /undo reverts the last file change.",
    ),
    whileItWorks: some(
      "Steer",
      "A follow-up prompt steers the turn. One with an image or skill ends the turn and runs next.",
    ),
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
      "AI Gateway only",
      "AI Gateway searches with Exa. Google, ChatGPT, Grok and custom connections can only fetch URLs.",
    ),
    webFetch: yes(),
    languageServers: no(),
    backgroundShells: yes(),

    // Safety
    asksFirst: some(
      "Model review",
      "Routine work runs. A model checks the rest. Ask mode asks you.",
    ),
    osSandbox: some(
      "Remote, experimental",
      "Commands run as host subprocesses by default, and permission review is not OS isolation. With experimental.sandbox_execution on, shell commands can run in a Vercel Sandbox.",
    ),

    // Extending
    plugins: some(
      "Experimental mods",
      "Off by default. With experimental.mods on, /mods installs packages of skills, agent profiles, model connections, MCP servers and themes.",
    ),
    hotReload: yes(
      "Skills, MCP, themes",
      "New and changed skills load on the next prompt. MCP server changes apply without a restart. Theme files redraw within seconds.",
    ),
    hooks: some(
      "Experimental",
      "Off by default. With experimental.hooks on, fx runs hook files that you trust. The library can also watch events.",
    ),
    sdk: yes("Node, Wasm"),

    // Interface
    editors: yes("ACP", "Agent Client Protocol, through fx acp."),
    desktopOrWeb: some(
      "Browser demo",
      "fx.sh/try runs fx in the browser through WebAssembly. It has no desktop or web app.",
    ),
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
