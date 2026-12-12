import { no, some, yes, type Review } from "../features";

export default {
  version: "3.0.76",
  month: "2026-12",
  source: "https://github.com/cline/cline/tree/cli-v3.0.76/apps/cli",
  cells: {
    // At a glance
    language: yes("TypeScript"),
    nativeBinary: no(
      "The CLI is a standalone Bun bundle, with the JavaScript runtime included.",
    ),
    license: yes("Apache-2.0"),
    windows: yes("x64, ARM64"),
    models: yes(
      "Multiple providers",
      "The CLI shares providers with the editor integration and accepts subscription logins, API keys and compatible endpoints.",
    ),
    localModels: yes("Ollama, LM Studio"),
    sessionData: yes(
      "SQLite",
      "The session service keeps its rows in a SQLite store.",
    ),

    // Sessions
    transcriptSearch: no(),
    ephemeralSessions: no(),
    rewind: yes(
      "Checkpoints",
      "/undo or Esc Esc restores a checkpoint. The CLI turns checkpoints on by default.",
    ),
    whileItWorks: yes(
      "Queue, steer",
      "The terminal keeps queued prompts and can steer one into the current turn.",
    ),
    sideQuestion: no(),

    // Workflow
    planMode: yes("Plan / Act"),
    goals: no(),
    worktrees: yes(
      "--worktree",
      "The flag creates a detached git worktree under ~/.cline/worktrees/ and runs the task there.",
    ),
    diffViewer: no(
      "Diffs show only inside tool output, with no command for the working tree.",
    ),
    codeReview: no(),
    memory: no(),

    // Agent
    subagents: yes(
      "spawn_agent",
      "The SDK ships a spawn_agent tool and team tools. They are off in yolo mode by default.",
    ),
    webSearch: some(
      "Provider-native",
      "Uses the model provider's own search. It needs a model that supports it and is off in yolo mode.",
    ),
    webFetch: yes("fetch_web_content"),
    languageServers: no(),

    // Safety
    asksFirst: some(
      "Opt-in",
      "Tool calls are auto-approved by default. --auto-approve false makes the terminal ask first.",
    ),
    osSandbox: no(),

    // Extending
    plugins: yes(
      "cline plugin",
      "Plugins can add tools, hooks, commands, rules and providers. Install them with cline plugin install.",
    ),
    hotReload: some(
      "Skills live, plugins per session",
      "A file watcher reloads skills, rules and workflows. New sessions import plugins fresh.",
    ),
    pluginUi: no("The plugin API has no way to add interface elements."),
    hooks: yes(
      "Hooks directory",
      "The CLI handles hook payloads with the hook command and accepts extra hook directories.",
    ),
    sdk: yes("TypeScript", "The @cline/sdk package is Apache-2.0."),

    // Interface
    editors: yes(
      "ACP, VS Code",
      "The CLI exposes ACP and Cline ships a separate VS Code integration.",
    ),
    desktopOrWeb: yes(
      "Desktop, web",
      "cline hub dashboard serves a browser dashboard. Cline Desktop is a separate app.",
    ),
    vimMode: no(),
    screen: yes(
      "Full screen",
      "The OpenTUI renderer starts in its default alternate screen.",
    ),
    notifications: some(
      "Menubar app",
      "The hub emits a notification when a run completes. A separate menubar app shows it. The terminal UI shows none.",
    ),
    voiceInput: no("Voice input ships in Cline Desktop, not in the CLI."),
    nextPrompt: no(),
    customThemes: no(
      "The TUI offers only built-in themes. The theme setting stores a theme id.",
    ),
    latexMath: no(),
    diagrams: no(),
  },
} satisfies Review;
