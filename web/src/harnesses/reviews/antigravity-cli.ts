import { some, yes, type Review } from "../features";

export default {
  version: "1.5.30",
  month: "2026-12",
  source:
    "https://github.com/google-antigravity/antigravity-cli/releases/tag/1.5.30",
  cells: {
    language: yes(
      "Go",
      "The changelog mentions Go goroutine leaks and the in-process GOMAXPROCS default (CHANGELOG.md).",
    ),
    nativeBinary: yes(
      "Standalone",
      "A Go program installed by a standalone install script. The changelog sets its in-process GOMAXPROCS.",
    ),
    sessionData: yes(
      "SQLite",
      "Conversations are SQLite databases in ~/.gemini/antigravity-cli/conversations, with transcript.jsonl logs.",
    ),
    license: {
      level: "no",
      text: "Proprietary",
      detail:
        "The repository holds a changelog and examples, no license file. Use is under the Google Terms of Service.",
    },
    windows: yes(
      "Native CLI",
      "The README ships PowerShell and CMD installers.",
    ),
    models: yes(
      "Gemini, custom",
      "Gemini models in /model, and custom models with a GEMINI_API_KEY.",
    ),
    transcriptSearch: some(
      "Full screen",
      "Transcript mode searches the conversation with / and jumps between prompts with [ and ].",
    ),
    rewind: some(
      "Chat only",
      "Reopens an earlier prompt for editing and resending without changing files.",
    ),
    whileItWorks: yes(
      "Queue",
      "Prompts sent while a turn runs are queued and run afterwards.",
    ),
    sideQuestion: yes(
      "/btw",
      "Side questions run in a card without changing the main chat.",
    ),
    planMode: yes("/plan"),
    goals: yes("/goal", "Goals run until completed or cancelled."),
    worktrees: some(
      "Subagents",
      "Subagents and swarm workers can get an isolated Git worktree.",
    ),
    diffViewer: yes("/diff", "Searchable all-changes and per-turn views."),
    subagents: yes("/agents", "Subagents are listed and created in /agents."),
    webSearch: yes("search_web"),
    webFetch: yes("read_url_content"),
    backgroundShells: yes(
      "Background tasks",
      "Long commands run as background tasks, listed in /tasks.",
    ),
    asksFirst: some(
      "Mode-dependent",
      "Agent mode and saved permission rules control when the CLI asks.",
    ),
    osSandbox: some(
      "Platform-dependent",
      "The terminal sandbox can be unavailable depending on the host. Auto mode warns when it cannot use the sandbox.",
    ),
    plugins: yes(
      "Plugin bundles",
      "Plugins bundle skills, MCP servers, subagents, rules and hooks.",
    ),
    hotReload: some(
      "Skills only",
      "/skills reload applies skills without a restart.",
    ),
    hooks: yes("hooks.json", "PreToolUse and PreInvocation hooks."),
    editors: yes("ACP", "agy acp exposes the CLI to compatible editors."),
    desktopOrWeb: yes(
      "Both",
      "A separate Antigravity desktop app and a Remote Control browser view are available.",
    ),
    screen: yes("Both", "Full-screen and inline rendering modes."),
    notifications: some(
      "Progress bar",
      "Terminal progress bar indicators show when a session needs attention.",
    ),
    vimMode: yes("Editor mode", "Set Editor Mode to vim in /config."),
    voiceInput: yes("/voice", "Dictation transcribes speech into the prompt."),
    latexMath: yes(
      "Kitty images",
      "Math renders as images in Kitty graphics terminals, with a Unicode fallback.",
    ),
    diagrams: yes(
      "Mermaid",
      "Mermaid flowcharts and sequence diagrams render as images or ASCII.",
    ),
  },
} satisfies Review;
