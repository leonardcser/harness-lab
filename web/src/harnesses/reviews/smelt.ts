import { no, some, tools, yes, type Review } from "../features";

export default {
  version: "0.10.0",
  month: "2026-12",
  source: "https://github.com/leonardcser/smelt/tree/v0.10.0",
  cells: {
    // At a glance
    language: yes("Rust"),
    nativeBinary: yes(),
    license: yes("MIT"),
    windows: yes(),
    models: yes(
      "Multiple providers",
      "OpenAI, Anthropic, ChatGPT, Copilot, Kimi, Claude Code and any compatible API.",
    ),
    localModels: yes("Yes", "Ollama, vLLM, SGLang, llama.cpp and others."),
    tools: tools(
      "ask_user_question",
      "bash",
      "edit_file",
      "enter_worktree",
      "glob",
      "grep",
      "load_skill",
      "present_plan",
      "read_file",
      "read_process_output",
      "show_image",
      "smelt_reload",
      "stop_process",
      "switch_cwd",
      "web_fetch",
      "web_search",
      "write_file",
    ),
    sessionData: yes("SQLite"),

    // Sessions
    fullHistory: yes(),
    transcriptSearch: yes("Yes", "Search with / and ?, as in Vim."),
    ephemeralSessions: yes(
      "--ephemeral",
      "The session is deleted on exit and never listed for resume.",
    ),
    rewind: some(
      "Chat only",
      "Esc Esc or /rewind rolls the conversation back to an earlier message. File edits stay.",
    ),
    whileItWorks: yes("Both", "Enter queues. Ctrl+Enter steers."),
    sideQuestion: yes("/btw"),

    // Workflow
    planMode: yes("Yes", "Shift+Tab. Plans are saved as files."),
    goals: some(
      "Opt-in",
      'A bundled plugin that is off by default. Add require("smelt.plugins.goal") to init.lua.',
    ),
    worktrees: yes(
      "Yes",
      "/worktree or --worktree. The agent can also create one.",
    ),
    diffViewer: yes("/diff"),
    fileViewer: yes(
      "/files",
      "Finds files by name, with a source preview beside the results. /search finds text in files.",
    ),
    codeReview: some("/simplify", "It reviews quality and reuse, not bugs."),
    memory: no(),

    // Agent
    subagents: no("Left out on purpose."),
    webSearch: yes("Yes", "DuckDuckGo, or Brave if you set an API key."),
    webFetch: yes(),
    languageServers: some("Opt-in", "A bundled plugin. It is off by default."),
    backgroundShells: yes(),

    // Safety
    asksFirst: yes(),
    osSandbox: some(
      "Files only",
      "Commands run in bubblewrap on Linux and Seatbelt on macOS, with the access of the mode. It does not limit the network, and it is off on Windows and when bwrap is missing. The docs call it a convenience, not a security boundary.",
    ),

    // Extending
    plugins: yes("Lua", "Plugins reload without a restart."),
    hotReload: yes(
      "Automatic",
      "Lua config and plugins reload when their files change, or with /reload.",
    ),
    pluginUi: yes(),
    hooks: yes("Lua"),
    sdk: some(
      "Headless",
      "No library. smelt --headless --format json streams events for scripts.",
    ),

    // Interface
    editors: no(),
    desktopOrWeb: no(),
    vimMode: yes(
      "Everywhere",
      "Off by default: set smelt.settings.vim = true. Works in the prompt and the transcript.",
    ),
    screen: some("Full screen"),
    notifications: some("Opt-in", "Off by default."),
    voiceInput: no(),
    nextPrompt: yes(),
    customThemes: yes(),
    latexMath: yes(
      "Images",
      "As images in terminals with Kitty graphics, and as Unicode text in others.",
    ),
    diagrams: yes("Text", "Mermaid diagrams, drawn with text."),
  },
} satisfies Review;
