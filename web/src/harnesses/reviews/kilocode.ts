import { no, some, yes, type Review } from "../features";

export default {
  version: "7.8.40",
  month: "2026-12",
  source: "https://github.com/Kilo-Org/kilocode/tree/v7.8.40",
  cells: {
    // At a glance
    language: yes("TypeScript, Bun"),
    nativeBinary: no(
      "The CLI is a Bun executable with its JavaScript runtime included.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Native CLI",
      "The build script has win32 targets, and the sandbox backend has a win32 branch.",
    ),
    models: yes("Multiple providers"),
    localModels: yes(
      "Ollama, LM Studio",
      "Kilo's provider docs cover Ollama and LM Studio.",
    ),
    tools: some(
      "Varies",
      "The set depends on the client, experimental flags and memory state. The LSP tool needs KILO_EXPERIMENTAL_LSP_TOOL.",
    ),
    sessionData: yes(
      "SQLite",
      "The CLI stores sessions in its local SQLite database.",
    ),

    // Sessions
    transcriptSearch: no(
      "Searched the session view and keybinds for a find command and found none.",
    ),
    ephemeralSessions: no(
      "Searched the run and TUI options for an ephemeral or no-save flag and found none.",
    ),
    rewind: yes(
      "Chat and files",
      "/undo and /redo restore the files from snapshots when the turn kept checkpoint data. /fork branches from an earlier message.",
    ),
    sideQuestion: no(
      "Searched the TUI and server for a side-question or /btw command and found none.",
    ),

    // Workflow
    planMode: yes("Plan mode", "The plan agent disallows all edit tools."),
    goals: yes(
      "/goal",
      "The agent keeps working across turns until it reports the goal complete or blocked.",
    ),
    worktrees: yes(
      "Yes",
      "kilo --worktree <name> and the kilo worktree command. /workspaces lists them in the TUI.",
    ),
    diffViewer: yes("/diff"),
    fileViewer: no(
      "No file viewer. The sidebar lists changed files, and @ completes paths in the prompt.",
    ),
    codeReview: yes(
      "/review",
      "Reviews uncommitted, staged, unpushed, branch, commit or PR changes.",
    ),
    memory: some(
      "Opt-in",
      "Project memory is off by default. When on, the agent saves and recalls notes with the kilo_memory_save and kilo_memory_recall tools.",
    ),

    // Agent
    subagents: yes("Task tool", "Built-in agents can run as subagents."),
    webSearch: yes("websearch"),
    webFetch: yes("webfetch"),
    languageServers: some(
      "Diagnostics",
      "Edit results carry LSP diagnostics. The code navigation tool is experimental and needs KILO_EXPERIMENTAL_LSP_TOOL.",
    ),
    backgroundShells: yes(
      "/process",
      "The background_process tool starts, monitors, restarts and stops long-running commands. /process manages them.",
    ),

    // Safety
    asksFirst: some(
      "Configurable",
      "Shell commands ask unless allowlisted. File edits are allowed by default in the CLI. Permission rules and /auto-approve change this.",
    ),
    osSandbox: some(
      "Opt-in",
      "Off by default. The /sandbox toggle uses Seatbelt on macOS and bubblewrap on Linux. Windows has no backend.",
    ),

    // Extending
    plugins: yes("TypeScript plugins"),
    hotReload: some(
      "Manual",
      "/reload reloads config, skills, agents and commands from disk. It is a command, not a file watcher.",
    ),
    pluginUi: yes(
      "Slots and routes",
      "TUI plugins can register commands, routes and UI slots.",
    ),
    hooks: yes(
      "Plugin events",
      "Plugins can run code on events and before or after tool calls.",
    ),
    sdk: yes("TypeScript", "The @kilocode/sdk package."),

    // Interface
    editors: yes(
      "VS Code, JetBrains, Zed",
      "Separate VS Code and JetBrains integrations live in the repository. A Zed extension launches the CLI.",
    ),
    desktopOrWeb: yes(
      "Desktop",
      "Kilo Desktop runs a local copy of the CLI behind a chat interface.",
    ),
    vimMode: yes("/vim", "Toggles vim modal editing in the prompt."),
    notifications: yes(
      "Desktop and sound",
      "A built-in plugin notifies when the terminal is blurred and plays a sound on turn end or error.",
    ),
    voiceInput: some(
      "VS Code",
      "The VS Code extension dictates prompts through Kilo Gateway and needs FFmpeg and a Kilo sign-in. The terminal UI has no voice input.",
    ),
    customThemes: yes("JSON files", "Theme files go in a themes/ directory."),
    latexMath: no(
      "Searched the TUI and CLI source for LaTeX or math rendering and found none.",
    ),
    diagrams: no(
      "The CLI prompt does not ask for Mermaid. Only VS Code and JetBrains get that prompt.",
    ),
  },
} satisfies Review;
