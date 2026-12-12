import { no, some, yes, type Review } from "../features";

export default {
  version: "0.2.23",
  month: "2026-12",
  source:
    "https://github.com/langchain-ai/deepagents/tree/deepagents-code%3D%3D0.2.23/libs/code",
  cells: {
    // At a glance
    language: yes("Python"),
    nativeBinary: no(
      "The interactive CLI is the deepagents-code Python package.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Via Python",
      "The changelog lists Windows startup, editor and console fixes.",
    ),
    models: yes(
      "Multiple providers",
      "OpenAI, Anthropic and Gemini are installed by default. Extras add many more, such as Bedrock, Groq, Mistral and OpenRouter.",
    ),
    localModels: yes(
      "Ollama",
      "The installer offers an Ollama provider extra.",
    ),
    tools: some(
      "Varies",
      "web_search is bound only when a Tavily key is set, and the filesystem tools can be limited with an allowlist.",
    ),
    sessionData: yes(
      "SQLite",
      "The CLI uses a local LangGraph SQLite checkpointer.",
    ),

    // Sessions
    transcriptSearch: no(
      "Only prompt history has search (Ctrl+R). The transcript has no search.",
    ),
    ephemeralSessions: no(),
    rewind: no(),
    whileItWorks: some(
      "Queue",
      "Messages sent while the agent works wait in a queue.",
    ),
    sideQuestion: yes(
      "/btw",
      "Asks a tool-free side question without changing the conversation.",
    ),

    // Workflow
    planMode: no(),
    goals: yes(
      "/goal",
      "Sets a persistent objective with acceptance criteria that the agent works toward.",
    ),
    worktrees: no(),
    diffViewer: no(
      "Diffs appear in edit approvals. There is no /diff command.",
    ),
    codeReview: no(),
    memory: yes(
      "Persistent",
      "The agent saves learnings to AGENTS.md memory files. /remember saves context to memory or skills.",
    ),

    // Agent
    subagents: yes(
      "Custom agents",
      "Subagent definitions load from user and project folders and run through the task tool.",
    ),
    webSearch: yes("Tavily", "Needs a Tavily API key."),
    webFetch: yes(),
    languageServers: no(),
    backgroundShells: no(),

    // Safety
    asksFirst: yes(
      "Approval modes",
      "Manual, Auto (a classifier reviews actions) and YOLO modes.",
    ),
    osSandbox: some(
      "Remote",
      "Optional remote sandbox backends can isolate commands. This is not the default local execution mode.",
    ),

    // Extending
    plugins: yes(
      "Marketplace",
      "/plugins installs and manages plugins from marketplaces. Plugins can add hooks and, experimentally, Python extensions.",
    ),
    hotReload: some(
      "Manual",
      "/reload re-reads config, themes and skills without a restart. Nothing reloads on its own.",
    ),
    pluginUi: no(
      "The extension API gives read-only session context and cannot change the interface.",
    ),
    hooks: yes(
      "hooks.json",
      "User, project and plugin hooks run shell commands on events such as PreToolUse, PostToolUse, UserPromptSubmit and Stop. Project hooks need workspace trust.",
    ),
    sdk: yes("Python", "The CLI is built on the Deep Agents SDK."),

    // Interface
    editors: yes(
      "ACP",
      "dcode --acp runs an Agent Client Protocol server over stdio for editors.",
    ),
    desktopOrWeb: no(),
    vimMode: no(),
    screen: some(
      "Full screen",
      "The Textual app runs full screen. No inline mode was found.",
    ),
    notifications: some(
      "Terminal status",
      "Reports working, waiting and finished states with OSC 7501 and progress with OSC 9;4 to terminals that support them. No desktop notification was found.",
    ),
    voiceInput: no(),
    nextPrompt: no(),
    customThemes: yes(
      "config.toml",
      "Define themes under [themes.<name>] in config.toml.",
    ),
    latexMath: no(),
    diagrams: no(),
  },
} satisfies Review;
