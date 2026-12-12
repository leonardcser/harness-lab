import { no, some, yes, type Review } from "../features";

export default {
  version: "2.10.0",
  month: "2026-12",
  source:
    "https://github.com/MoonshotAI/kimi-code/tree/%40moonshot-ai/kimi-code%402.10.0",
  cells: {
    language: yes("TypeScript, Node"),
    nativeBinary: no(
      "The install script ships a Node.js single-executable build, and the npm package runs on Node.js.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Via Node.js",
      "The CLI README provides a PowerShell installer. It uses Git Bash as its shell, so Git for Windows must be installed.",
    ),
    models: yes(
      "Multiple providers",
      "Supports Kimi, Anthropic, OpenAI, Gemini, Vertex AI, Bedrock, and custom OpenAI-compatible providers.",
    ),
    localModels: yes(
      "OpenAI-compatible",
      "The OpenAI Chat Completions provider takes a custom base URL and API key.",
    ),
    sessionData: yes(
      "JSONL",
      "Each session keeps a state file and one JSONL event stream for the main agent and each subagent.",
    ),
    ephemeralSessions: no(
      "No flag or setting skips saving. Every run, including kimi -p, is stored under sessions/.",
    ),
    transcriptSearch: some(
      "Full screen",
      "/find or Ctrl-F searches the current conversation in full screen mode.",
    ),
    rewind: some("Chat only", "/undo removes recent prompts from the context."),
    whileItWorks: yes(
      "Both",
      "Enter queues by default, and a setting makes it steer. Ctrl-Q always queues and Ctrl-S always steers.",
    ),
    sideQuestion: yes(
      "/btw",
      "Opens a side conversation in a forked subagent.",
    ),
    planMode: yes(
      "Plan mode",
      "Shift+Tab or /plan. Only the user turns it on, and exiting needs your confirmation.",
    ),
    goals: yes(
      "/goal",
      "Goals can be paused, resumed, and queued with /goal next.",
    ),
    worktrees: yes(
      "/worktree",
      "/worktree manages worktrees, and kimi -w starts in a new one.",
    ),
    diffViewer: some(
      "Web only",
      "The web UI shows per-file diffs of the agent's edits for each turn. The terminal has no working tree diff view.",
    ),
    fileViewer: some(
      "Web only",
      "The web UI has a file tree with a file preview panel. The terminal has none.",
    ),
    codeReview: no(
      "No review command among the built-in slash commands and skills.",
    ),
    memory: no(
      "No agent-written memory. Only AGENTS.md instructions are read.",
    ),
    subagents: yes(
      "Built in",
      "Coder, explore and plan subagents run in isolated conversation contexts. Swarm mode adds item-based parallel subagents.",
    ),
    webSearch: some(
      "Kimi service",
      "The tool appears only when a search endpoint exists: a Kimi login, a provider searchUrl, or a configured Moonshot search service.",
    ),
    webFetch: yes("FetchURL"),
    languageServers: no("No LSP client or language server settings."),
    backgroundShells: yes(
      "Background tasks",
      "Bash can run in the background, with task list, output, stop and wait tools.",
    ),
    asksFirst: yes(
      "Approval modes",
      "Always Ask is the default. Ask When Needed and Never Ask loosen it.",
    ),
    osSandbox: no(
      "Commands run directly on the host. The system prompt says the environment is not a sandbox.",
    ),
    plugins: yes(
      "Plugin manager",
      "/plugins installs plugins from official and curated marketplaces.",
    ),
    hotReload: some(
      "Skills only",
      "Skill changes reload the catalog automatically. Plugin changes need /reload or a new session.",
    ),
    pluginUi: no(
      "The plugin manifest has no UI fields. Plugins add skills, agents, prompt commands, MCP servers and hooks.",
    ),
    hooks: yes(
      "Lifecycle hooks",
      "Shell commands run on events such as PreToolUse and can block or rewrite a call.",
    ),
    sdk: yes("Node SDK", "The @moonshot-ai/kimi-code-sdk package."),
    editors: yes(
      "ACP, VS Code",
      "kimi acp serves Zed and JetBrains IDEs. There is also an official VS Code extension.",
    ),
    desktopOrWeb: yes(
      "Desktop, web",
      "The desktop app is a separate package from the reviewed CLI. kimi web opens a web UI.",
    ),
    vimMode: no(
      "No modal Vim editing. Ctrl-G opens an external editor such as Vim.",
    ),
    screen: some(
      "Both",
      "Full screen is the default. Regular mode uses the terminal scrollback.",
    ),
    notifications: yes(
      "Desktop",
      "Desktop notifications can fire when the terminal is unfocused.",
    ),
    voiceInput: no(),
    nextPrompt: some(
      "Beta",
      "Prompt prediction is opt-in and accepted with Tab or Right Arrow.",
    ),
    customThemes: yes("JSON themes"),
    diagrams: yes(
      "Mermaid",
      "Mermaid blocks are drawn in the terminal by default.",
    ),
    latexMath: yes("Unicode", "Math in messages renders as Unicode text."),
  },
} satisfies Review;
