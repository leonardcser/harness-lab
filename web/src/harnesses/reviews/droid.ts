import { no, some, yes, type Review } from "../features";

export default {
  version: "1.33.0",
  month: "2026-12",
  source: "https://docs.factory.com/changelog/cli-updates",
  cells: {
    // At a glance
    language: yes(
      "JavaScript, Bun",
      "The Linux 1.33.0 release is a Bun runtime executable. The original source language isn't public.",
    ),
    nativeBinary: no("Droid ships as an executable with Bun bundled."),
    license: yes(
      "Proprietary",
      "The npm package is UNLICENSED. Factory publishes the CLI binary and docs, not the harness source.",
    ),
    windows: yes("Native CLI", "A PowerShell installer is documented."),
    models: yes(
      "Multiple providers",
      "Factory models, plus custom OpenAI, Anthropic and generic chat-completion endpoints.",
    ),
    localModels: yes(
      "Yes",
      "Factory documents local Ollama and LM Studio endpoints.",
    ),
    tools: some(
      "Varies",
      "The documented droid exec --list-tools command lists tools for the selected model.",
    ),
    sessionData: yes(
      "JSONL",
      "Factory's hooks reference shows JSONL transcript files under ~/.factory/projects/.",
    ),

    // Sessions
    rewind: yes(
      "/rewind-conversation",
      "Undoes recent changes in the session. A third Escape also opens the rewind menu.",
    ),
    whileItWorks: yes(
      "Queues",
      "Ctrl+Enter queues a message to send after the turn.",
    ),
    sideQuestion: yes("/btw", "The answer appears in a separate scroll view."),

    // Workflow
    planMode: yes("Spec mode", "No code changes until you approve the plan."),
    worktrees: yes("--worktree", "Runs the session in its own git worktree."),
    codeReview: yes("/review"),
    memory: no("The docs say Droid has no built-in memory between sessions."),

    // Agent
    subagents: yes(
      "Custom Droids",
      "Built-in worker and explorer subagents, plus custom droids defined as Markdown files.",
    ),
    webSearch: yes(
      "WebSearch",
      "A built-in tool that needs at least low autonomy.",
    ),
    webFetch: yes(
      "FetchUrl",
      "A built-in tool that needs at least low autonomy.",
    ),
    languageServers: some(
      "IDE only",
      "The getIdeDiagnostics tool reads diagnostics from a connected IDE. The CLI sends no LSP requests of its own.",
    ),
    backgroundShells: yes(
      "fireAndForget",
      "The Execute tool takes fireAndForget: true for long-running commands, and background processes are listed and managed in the CLI.",
    ),

    // Safety
    asksFirst: yes(
      "Default",
      "At the default Off autonomy level, only read tools and allowlisted commands run without approval. Higher levels approve more.",
    ),
    osSandbox: some(
      "Opt-in",
      "Seatbelt on macOS, bubblewrap with seccomp on Linux, MXC on Windows. It is off until sandbox.enabled is set.",
    ),

    // Extending
    plugins: yes(
      "Plugin bundles",
      "Bundles can include commands, droids, skills and hooks.",
    ),
    hooks: yes(),
    sdk: yes(
      "TypeScript, Python",
      "Packages @factory/droid-sdk and droid-sdk.",
    ),

    // Interface
    editors: yes(
      "VS Code, ACP",
      "A VS Code extension, plus ACP for JetBrains IDEs and Zed.",
    ),
    desktopOrWeb: yes(
      "Desktop app",
      "The Factory App for macOS and Windows has Droid built in.",
    ),
    vimMode: yes(
      "/vim",
      "Toggles vim keybindings for the chat input. The general.vimMode setting keeps the choice.",
    ),
    screen: yes(
      "Full screen",
      "The quickstart describes a full-screen terminal interface.",
    ),
    notifications: yes(
      "Sounds",
      "completionSound and awaitingInputSound play when a turn ends or Droid waits for input.",
    ),
    voiceInput: some(
      "Desktop app",
      "The changelog lists voice dictation for the Factory App. The terminal CLI has no documented dictation command.",
    ),
    diagrams: yes("Text", "Mermaid diagrams, drawn as ASCII art."),
  },
} satisfies Review;
