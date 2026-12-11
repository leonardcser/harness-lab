import { no, some, tools, yes, type Review } from "../features";

export default {
  version: "0.172.0",
  month: "2026-11",
  source: "https://github.com/openai/codex/tree/rust-v0.172.0",
  cells: {
    // At a glance
    language: yes("Rust"),
    nativeBinary: yes(),
    license: yes("Apache-2.0"),
    windows: yes(),
    models: yes(
      "OpenAI, custom",
      "Also supports Amazon Bedrock, Google Cloud Vertex AI and compatible Responses API servers. It no longer supports Chat Completions.",
    ),
    localModels: yes("Ollama, LM Studio"),
    tools: tools(
      "close_agent",
      "create_goal",
      "create_thread",
      "create_worktree",
      "exec_command",
      "fork_thread",
      "get_goal",
      "get_worktree_creation_status",
      "list_archived_threads",
      "list_mcp_resource_templates",
      "list_mcp_resources",
      "list_threads",
      "list_worktrees",
      "read_mcp_resource",
      "read_thread",
      "request_user_input",
      "resume_agent",
      "send_input",
      "send_message_to_thread",
      "set_thread_archived",
      "set_thread_title",
      "spawn_agent",
      "update_goal",
      "view_image",
      "wait_agent",
      "wait_threads",
      "web_search",
      "write_stdin",
    ),
    sessionData: yes("JSONL, SQLite"),

    // Sessions
    fullHistory: yes(),
    transcriptSearch: yes(),
    ephemeralSessions: some(
      "Headless",
      "codex exec --ephemeral. The terminal UI always saves the session.",
    ),
    rewind: some("Chat only"),
    whileItWorks: yes("Both", "Enter steers. Tab queues."),
    sideQuestion: yes("/side", "Also /btw. It opens a temporary fork."),

    // Workflow
    planMode: yes("Yes", "/plan."),
    goals: yes("/goal", "A goal stops at a usage limit until you resume it."),
    worktrees: yes("Yes", "/worktree or --worktree."),
    diffViewer: yes("/diff"),
    fileViewer: some(
      "Desktop app, TUI",
      "The desktop app opens project files in its side panel. In the terminal UI, a workspace sidebar lists the files and links of the conversation and opens Markdown and image previews that you cannot edit.",
    ),
    codeReview: yes("/review"),
    memory: some("Opt-in", "Off by default. /memories turns it on."),

    // Agent
    subagents: yes(),
    webSearch: yes(),
    webFetch: no(),
    languageServers: no(),
    backgroundShells: yes("Yes", "/ps lists them and /stop stops them."),

    // Safety
    asksFirst: yes(),
    osSandbox: yes(
      "Default",
      "Read-only until you trust the project, then workspace-write. /permissions can select a named permission profile.",
    ),

    // Extending
    plugins: yes(
      "Bundles",
      "Skills, hooks, MCP servers and commands. Shared in marketplaces.",
    ),
    hotReload: some("Skills", "Changed skill files load without a restart."),
    pluginUi: no(),
    hooks: yes("14 events"),
    sdk: yes("TS, Python"),

    // Interface
    editors: yes("VS Code", "Also forks such as Cursor and Windsurf."),
    desktopOrWeb: yes("Both"),
    vimMode: yes("Prompt"),
    screen: yes(
      "Both",
      "Full screen by default. --no-alt-screen keeps the scrollback.",
    ),
    notifications: yes("Yes", "When the terminal is not in focus."),
    voiceInput: yes("/voice"),
    nextPrompt: no(
      "Answers can name follow-ups, but the terminal shows them as plain text that you cannot pick.",
    ),
    customThemes: some("Syntax only", "Custom .tmTheme files."),
    latexMath: some("Text", "A subset of TeX, as Unicode text."),
    diagrams: yes("Text", "Mermaid diagrams, drawn with text."),
  },
} satisfies Review;
