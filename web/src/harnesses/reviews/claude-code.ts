import { some, yes, type Review } from "../features";

export default {
  version: "2.1.346",
  month: "2026-12",
  source: "https://code.claude.com/docs/en/overview",
  cells: {
    // At a glance
    license: { level: "no", text: "Proprietary" },
    windows: yes(),
    models: some(
      "Claude, custom",
      "Claude is the default. Other models need an Anthropic-compatible gateway.",
    ),
    localModels: yes(
      "Yes",
      "Ollama documents connecting Claude Code to its local Anthropic-compatible API.",
    ),
    sessionData: yes("JSONL"),

    // Sessions
    transcriptSearch: some(
      "Full screen",
      "Ctrl+O opens the transcript, then / searches it. Search is documented for full screen rendering.",
    ),
    ephemeralSessions: some(
      "Headless",
      "--no-session-persistence works with --print only.",
    ),
    rewind: yes(
      "Chat and files",
      "It does not track files that only Bash changed.",
    ),
    whileItWorks: yes(
      "Both",
      "Enter queues a message. You can send it right away to steer.",
    ),
    sideQuestion: yes("/btw"),

    // Workflow
    planMode: yes("Yes", "/plan or Shift+Tab."),
    goals: yes("/goal"),
    worktrees: yes("Yes", "--worktree."),
    diffViewer: yes("/diff"),
    fileViewer: some(
      "Desktop app",
      "The desktop app has a Files pane that opens and edits files.",
    ),
    codeReview: yes("/review", "Also /security-review."),
    memory: yes(),

    // Agent
    subagents: yes(),
    webSearch: yes(),
    webFetch: yes(),
    languageServers: some("Plugins", "Plugins can add language servers."),
    backgroundShells: yes(),

    // Safety
    asksFirst: yes(),
    osSandbox: some(
      "Opt-in",
      "Off until turned on. It runs on macOS, Linux and WSL2, with bubblewrap on Linux. It is not supported on native Windows.",
    ),

    // Extending
    plugins: yes(
      "Bundles",
      "Commands, agents, skills, hooks and servers. Shared in marketplaces.",
    ),
    hotReload: yes(
      "Yes",
      "Changed skills load at once. /reload-plugins applies plugin changes.",
    ),
    pluginUi: yes(
      "Mods",
      "Mods are plugins that add panes and commands and change how the interface is drawn.",
    ),
    hooks: yes("35 events"),
    sdk: yes("TS, Python"),

    // Interface
    editors: yes(
      "2 IDEs",
      "VS Code and JetBrains. The JetBrains plugin is in beta.",
    ),
    desktopOrWeb: yes("Both"),
    vimMode: yes("Prompt"),
    screen: yes("Both", "/tui switches between full screen and inline."),
    notifications: yes(),
    voiceInput: yes("/voice", "It needs a Claude.ai account."),
    nextPrompt: yes(),
    customThemes: yes(
      "Yes",
      "JSON files in ~/.claude/themes, or from plugins.",
    ),
  },
} satisfies Review;
