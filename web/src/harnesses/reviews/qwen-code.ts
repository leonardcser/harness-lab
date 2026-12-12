import { no, some, yes, type Review } from "../features";

export default {
  version: "0.29.10",
  month: "2026-12",
  source: "https://github.com/QwenLM/qwen-code/tree/v0.29.10",
  cells: {
    // At a glance
    language: yes("TypeScript, Node"),
    nativeBinary: no("The CLI package requires Node.js 22 or newer."),
    license: yes("Apache-2.0"),
    windows: yes(
      "Yes",
      "The README documents a PowerShell standalone installer and an npm install.",
    ),
    models: yes(
      "Multiple providers",
      "OpenAI, Anthropic and Gemini protocols, plus any compatible endpoint.",
    ),
    localModels: yes(
      "Ollama, vLLM",
      "Any OpenAI-compatible local server, such as LM Studio.",
    ),
    sessionData: yes(
      "JSONL",
      "Project chat transcripts are stored under ~/.qwen/projects/<project>/chats/.",
    ),

    // Sessions
    ephemeralSessions: yes(
      "--no-chat-recording",
      "Disables saving chat history. --continue and --resume stop working.",
    ),
    rewind: yes(
      "/rewind",
      "Esc Esc or /rewind. File restore is offered when file checkpointing is on, the default in interactive mode.",
    ),
    whileItWorks: yes(
      "Both",
      "Enter steers the current turn. Ctrl+Q queues for the next turn.",
    ),
    sideQuestion: yes("/btw"),

    // Workflow
    planMode: yes(
      "Plan mode",
      "Read-only approval mode, also entered with /plan.",
    ),
    goals: yes("/goal"),
    worktrees: yes(
      "--worktree",
      "Also an enter_worktree tool for mid-session use.",
    ),
    diffViewer: yes("/diff"),
    codeReview: yes("/review"),
    memory: yes(
      "Auto-Memory",
      "Notes Qwen writes itself and reads in later sessions.",
    ),

    // Agent
    subagents: yes(),
    webSearch: yes(),
    webFetch: yes(),
    languageServers: some(
      "Experimental",
      "Opt-in with tools.lspEnabled or --experimental-lsp.",
    ),
    backgroundShells: yes("/tasks", "The shell tool accepts is_background."),

    // Safety
    asksFirst: yes("Approval modes"),
    osSandbox: yes(
      "bwrap, Landlock, Seatbelt, containers",
      "Linux tool execution uses bwrap or Landlock. The whole CLI can run under macOS Seatbelt, Docker or Podman.",
    ),

    // Extending
    plugins: yes(
      "Extensions",
      "Extensions bundle prompts, MCP servers, subagents, skills and commands.",
    ),
    hotReload: yes(
      "Extensions",
      "/extensions changes hot-reload without a restart.",
    ),
    pluginUi: some(
      "Experimental Mods",
      "Opt-in experimental.mods lets Mods draw a band above the prompt and rewrite reply rows.",
    ),
    hooks: yes("Lifecycle hooks"),
    sdk: yes("TypeScript, Python, Java"),

    // Interface
    editors: yes("IDE integrations, ACP"),
    desktopOrWeb: yes("Both"),
    vimMode: yes("/vim"),
    notifications: yes("Terminal bell", "general.terminalBell, on by default."),
    voiceInput: yes("Space to dictate"),
    nextPrompt: yes("Followup suggestions"),
    customThemes: yes("customThemes setting"),
    latexMath: yes("Markdown rendering"),
    diagrams: yes("Mermaid"),
  },
} satisfies Review;
