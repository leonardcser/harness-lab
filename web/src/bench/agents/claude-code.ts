import { no, some, tools, yes, type Profile } from "./features";

export default {
  tagline: "The official agent for Claude.",
  text: "It has plugins, hooks, subagents and file checkpoints. It is closed source.",
  cells: {
    // At a glance
    language: yes("TypeScript, Bun"),
    nativeBinary: no("It is a Bun executable with the runtime inside."),
    license: { level: "no", text: "Proprietary" },
    windows: yes(),
    models: some(
      "Claude only",
      "Other models need an Anthropic-compatible proxy.",
    ),
    localModels: some(
      "Through a proxy",
      "It needs an Anthropic-compatible proxy.",
    ),
    tools: tools(
      "Agent",
      "AskUserQuestion",
      "Bash",
      "CronCreate",
      "CronDelete",
      "CronList",
      "DesignSync",
      "Edit",
      "EnterPlanMode",
      "EnterWorktree",
      "ExitPlanMode",
      "ExitWorktree",
      "ListAgents",
      "Monitor",
      "NotebookEdit",
      "Read",
      "ReportFindings",
      "ScheduleWakeup",
      "SendMessage",
      "Skill",
      "TaskStop",
      "ToolSearch",
      "WebFetch",
      "WebSearch",
      "Workflow",
      "Write",
    ),
    sessionData: yes("JSONL"),

    // Sessions
    fullHistory: yes(),
    transcriptSearch: some(
      "Full screen",
      "Ctrl+O opens the transcript, then / searches it. In the classic renderer, send the transcript to the terminal and search there.",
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
    goals: yes("/goal, /loop", "/loop repeats a prompt on an interval."),
    worktrees: yes("Yes", "--worktree."),
    diffViewer: yes("/diff"),
    fileViewer: some(
      "Desktop app",
      "The desktop app has a file pane that opens and edits files. The terminal UI has none.",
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
    osSandbox: some("Opt-in", "Seatbelt on macOS, bubblewrap on Linux."),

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
      "Mods draw panes and bands, redraw the interface and run code on events.",
    ),
    hooks: yes("33 events"),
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
    latexMath: some(
      "VS Code",
      "The VS Code panel typesets math. The terminal does not.",
    ),
    diagrams: no(),
  },
} satisfies Profile;
