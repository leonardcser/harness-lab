import { no, some, yes, type Review } from "../features";

export default {
  version: "0.3.0-rc.1",
  month: "2026-12",
  source:
    "https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.3.0-rc.1",
  cells: {
    language: yes("TypeScript, Node"),
    nativeBinary: no(
      "The CLI installs from npm and runs on Node.js. The Python SDK single-file runtime bundles Node.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Yes",
      "The Desktop package ships dsh.cmd, and the Python SDK runtime supports Windows x64.",
    ),
    models: yes(
      "Multiple providers",
      "Supports DeepSeek, third-party providers and custom API endpoints.",
    ),
    localModels: yes(
      "Yes",
      "A custom model API can point at a self-hosted server.",
    ),
    tools: some(
      "Varies",
      "The tool set depends on the agent preset and the enabled plugins.",
    ),
    sessionData: yes(
      "JSONL",
      "The default profiles keep per-session JSONL logs, compressed with Zstandard.",
    ),
    ephemeralSessions: no(
      "Sessions are always persisted. Headless runs one fresh persisted session.",
    ),
    rewind: some(
      "Branch",
      "A branch action on a message forks the session at that point.",
    ),
    whileItWorks: yes(
      "Both",
      "Messages sent while a turn runs are queued, and each queued message has a steer action.",
    ),
    sideQuestion: some(
      "Experimental",
      "An experimental plugin adds /side, which forks the conversation into a side conversation.",
    ),
    planMode: yes(
      "/plan",
      "/plan enters plan mode, and exit_plan_mode presents the plan for approval.",
    ),
    goals: yes(
      "/goal",
      "create_goal, get_goal and update_goal tools drive a goal across turns.",
    ),
    worktrees: some(
      "Experimental",
      "An experimental plugin adds enter_worktree and exit_worktree tools.",
    ),
    diffViewer: yes(
      "Per turn",
      "Lists the files each turn changed, with line counts and a per-file comparison.",
    ),
    fileViewer: yes(
      "Files sidebar",
      "The Web sidebar browses and searches the workspace tree and previews files.",
    ),
    codeReview: no(
      "The only built-in commands are /permission, /feedback, /plan, /goal, /export and /compact. No review command or skill ships.",
    ),
    memory: some(
      "MCP overlay",
      "No built-in memory. Default-off reference configs connect a third-party memory MCP server.",
    ),
    subagents: yes(
      "Subagents",
      "The subagent tools can spawn, message, wait for and interrupt child agents.",
    ),
    webSearch: yes(),
    webFetch: yes(),
    languageServers: some(
      "Opt-in",
      "An optional lsp tool adds definitions, references, implementations and hover. No diagnostics, and no shipped preset mounts it.",
    ),
    backgroundShells: yes(
      "Jobs",
      "Shell commands can run in the background, and job tools list, read and kill them.",
    ),
    asksFirst: yes(
      "Approval modes",
      "Permission presets pair a sandbox mode with an approval policy. New sessions start with workspace-write and ask.",
    ),
    osSandbox: yes(
      "Local",
      "The shipped profiles confine commands on Linux, macOS and Windows. When no sandbox runner is usable, commands fail instead of running unconfined.",
    ),
    plugins: yes(
      "Cordis",
      "The harness is built around a plugin architecture.",
    ),
    hotReload: yes(
      "Config and skills",
      "Profile configuration and local skills reload live. Reloading module source is opt-in.",
    ),
    pluginUi: yes(
      "Web client",
      "Web client plugins define and fill typed UI slots.",
    ),
    hooks: some(
      "Experimental",
      "An experimental bridge runs existing Claude Code hooks.json or settings hooks.",
    ),
    sdk: yes(
      "Python, JSON-RPC",
      "The sdk profile serves SDK clients over JSON-RPC stdio.",
    ),
    editors: yes(
      "ACP",
      "The acp profile serves editors over Agent Client Protocol.",
    ),
    desktopOrWeb: yes(
      "Web, desktop",
      "dsh web serves a local browser interface, and a desktop app is available. This review covers the developer preview.",
    ),
    vimMode: no(
      "The Web composer has no Vim mode. A search of the source for vim found only terminal-pane references.",
    ),
    notifications: some(
      "In-app",
      "Session rows show unread and waiting-for-approval or waiting-for-answer states. No OS notification for a finished turn was found.",
    ),
    voiceInput: some(
      "Experimental",
      "An optional plugin transcribes speech with DeepSeek cloud or a local SenseVoice model.",
    ),
    nextPrompt: no(
      "A search of the source for prompt suggestions and ghost-text next prompts found none.",
    ),
    customThemes: yes(
      "Plugin themes",
      "A plugin can register a theme with token overrides and icon replacements.",
    ),
    latexMath: yes(
      "KaTeX",
      "Settled replies typeset $$...$$ and \\[...\\] math with KaTeX.",
    ),
    diagrams: no(
      "A search of the source for Mermaid found it only in the docs site tooling.",
    ),
  },
} satisfies Review;
