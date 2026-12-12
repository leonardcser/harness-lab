import { no, some, yes, type Review } from "../features";

export default {
  version: "1.0.0",
  month: "2026-12",
  source: "https://github.com/charmbracelet/crush/tree/v1.0.0",
  cells: {
    language: yes("Go"),
    nativeBinary: yes(),
    license: yes(
      "FSL-1.1-MIT",
      "Functional Source License with a future MIT grant.",
    ),
    windows: yes(),
    models: yes(
      "Multiple providers",
      "Includes configurable OpenAI-compatible providers.",
    ),
    localModels: yes("Ollama", "Also llama.cpp, LM Studio, LiteLLM and oMLX."),
    tools: some(
      "Varies",
      "The default tool set includes file, shell, search, background job and language server tools, with extra tools that depend on interactive mode, memory and MCP servers. Language server tools are off when auto_lsp is disabled and none are configured.",
    ),
    sessionData: yes("SQLite"),

    // Sessions
    transcriptSearch: no(),
    sideQuestion: no(),
    whileItWorks: yes(
      "Steer",
      "A message sent while it works is added to the running turn at its next step. The docs call it a queue.",
    ),

    // Workflow
    planMode: yes(
      "Plan mode",
      "A planning agent. Plans are saved as Markdown in .crush/plans/.",
    ),
    goals: no(),
    worktrees: no(),
    diffViewer: no(),
    codeReview: no(),

    // Agent
    subagents: yes(
      "Yes",
      "An agent tool delegates tasks, and agents can run in the background.",
    ),
    webSearch: yes(
      "Yes",
      "DuckDuckGo. The agentic_fetch subagent runs it, not the main agent.",
    ),
    webFetch: yes(),
    languageServers: yes("LSP"),
    backgroundShells: yes(),
    asksFirst: yes(
      "Yes",
      "Edits, shell commands and fetches prompt by default. Allow rules, yolo and sysadmin modes skip prompts.",
    ),

    // Safety
    osSandbox: no(),

    // Extending
    plugins: yes("Bash", "Bash plugins add providers and shell-backed tools."),
    hooks: yes(
      "13 events",
      "Shell commands, largely compatible with Claude Code hooks.",
    ),
    sdk: yes("HTTP", "The crush server command serves an HTTP API."),

    // Interface
    vimMode: no(),
    screen: some(
      "Full screen",
      "The interface always uses the alternate screen. No inline mode was found.",
    ),
    notifications: yes(
      "Yes",
      "Native, OSC or bell, sent when the terminal is unfocused.",
    ),
    voiceInput: no(),
    nextPrompt: no(),
    customThemes: yes(),
    latexMath: no(),
    diagrams: no(),
  },
} satisfies Review;
