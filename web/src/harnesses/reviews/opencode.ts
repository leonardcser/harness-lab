import { no, some, yes, type Review } from "../features";

export default {
  version: "2.5.1",
  month: "2026-12",
  source: "https://github.com/anomalyco/opencode/tree/v2.5.1",
  cells: {
    // At a glance
    language: yes("TypeScript, Bun"),
    nativeBinary: no("It is a Bun executable with the runtime inside."),
    license: yes("MIT"),
    windows: yes(),
    models: yes("Multiple providers", "Through the AI SDK and Models.dev."),
    localModels: yes(),
    sessionData: yes("SQLite"),

    // Sessions
    fullHistory: yes(),
    transcriptSearch: some(
      "Opt-in",
      "/find searches your prompts and the answers loaded in the session. It is an experiment that is off by default.",
    ),
    ephemeralSessions: no(),
    rewind: yes("Chat and files", "It keeps a git snapshot of your files."),
    whileItWorks: yes("Both", "Enter steers. Leader and Enter queues."),
    sideQuestion: yes("/btw"),

    // Workflow
    planMode: yes("Yes", "The plan agent. Tab switches agents."),
    goals: yes("/goal"),
    worktrees: yes(),
    diffViewer: yes("Yes", "With a file tree."),
    fileViewer: some(
      "Desktop and web",
      "The desktop and web apps have a file tree and open files. The terminal UI shows a file tree only beside diffs.",
    ),
    codeReview: yes("/review"),
    memory: some(
      "Opt-in",
      "An experimental flag gives the agent a global memory folder and runs a daily pass over recent sessions. Off in releases by default.",
    ),

    // Agent
    subagents: yes(),
    webSearch: yes(
      "Multiple providers",
      "Exa, Tavily, Firecrawl, Parallel and TinyFish work without a key. It asks once before it searches.",
    ),
    webFetch: yes(),
    languageServers: no(
      "The config accepts an lsp key, but the code has no language server client.",
    ),
    backgroundShells: yes(),

    // Safety
    asksFirst: some(
      "Opt-in",
      "By default every action is allowed, except reads of .env files, which ask. Rules can make other actions ask.",
    ),
    osSandbox: no(),

    // Extending
    plugins: yes("JavaScript", "JavaScript or TypeScript modules."),
    hotReload: yes(
      "Automatic",
      "Local plugins reload when their files change. /reload reloads the configuration.",
    ),
    pluginUi: yes(),
    hooks: yes("Plugins"),
    sdk: yes("JS, HTTP"),

    // Interface
    editors: yes("ACP, VS Code"),
    desktopOrWeb: yes("Both"),
    vimMode: no(),
    screen: yes(
      "Both",
      "Full screen by default. opencode mini keeps the scrollback.",
    ),
    notifications: some("Opt-in", "Off by default."),
    voiceInput: some(
      "Experiment",
      "Voice calls in the desktop and web app, behind an experiment toggle that is off by default.",
    ),
    nextPrompt: no(),
    customThemes: yes(),
    latexMath: yes(
      "Yes",
      "The desktop and web apps typeset math with KaTeX. The terminal shows it as Unicode text.",
    ),
    diagrams: yes("Text", "Mermaid diagrams, drawn with text."),
  },
} satisfies Review;
