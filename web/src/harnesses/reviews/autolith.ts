import { no, some, yes, type Review } from "../features";

export default {
  version: "0.76.0",
  month: "2026-12",
  source: "https://github.com/lambda-symbolics/autolith/tree/v0.76.0",
  cells: {
    // At a glance
    language: yes("Common Lisp"),
    nativeBinary: yes(
      "Standalone",
      "Published as a standalone executable with its Lisp image.",
    ),
    license: yes("ISC"),
    windows: yes("x64"),
    models: yes(
      "Multiple providers",
      "ChatGPT, Copilot, Grok, Nous, Anthropic, OpenCode, OpenRouter, Mistral and Vertex AI. Channels can use different models and reasoning settings.",
    ),
    localModels: yes(
      "Yes",
      "Register Ollama or any OpenAI-compatible server with register-openai-compatible-provider.",
    ),
    tools: some(
      "Varies",
      "Tool registration depends on the active context, for example knowledge tools and self-modification tools can be left out.",
    ),
    sessionData: yes(
      "S-expressions",
      "The conversation store writes conversation.sexp files.",
    ),

    // Sessions
    fullHistory: yes(
      "Yes",
      "(history) loads earlier transcript pages from the durable conversation records.",
    ),
    transcriptSearch: no(
      "Only pickers and the fact manager search. The transcript has no search key.",
    ),
    ephemeralSessions: no("No option runs a channel without saving it."),
    rewind: no("No command rolls a conversation back to an earlier turn."),
    whileItWorks: yes(
      "Both",
      "A working agent gets messages as steering. Tab queues a follow-up. ACP has steer and queue.",
    ),
    sideQuestion: no("No side question command among the built-in commands."),

    // Workflow
    planMode: no(
      "Permission modes are ask, auto, sandbox and full. None is read-only planning.",
    ),
    goals: yes(
      "Yes",
      "Persistent plans, verification criteria and scheduled continuations.",
    ),
    worktrees: yes(
      "Child worktrees",
      "child.worktree inspects, applies or cherry-picks work from an isolated child checkout.",
    ),
    diffViewer: no("No built-in command shows working tree changes."),
    fileViewer: some(
      "Lisp prompt",
      "Run (resource.read :uri ...) at the prompt and complete paths with @. There is no file viewer.",
    ),
    codeReview: some(
      "Mission reviews",
      "mission-review checkpoints review declared files for an active mission. There is no review command for your changes.",
    ),
    memory: yes(
      "Facts",
      "A persistent fact store with cited evidence. Relevant facts are offered to the model.",
    ),

    // Agent
    subagents: yes(
      "Channels",
      "child.spawn creates child channels, up to 32 per agent. Agents coordinate through a world of channels.",
    ),
    webSearch: some(
      "Provider-side",
      "web.run and hosted web_search run on the model provider, so it depends on the selected provider and web search mode.",
    ),
    webFetch: yes(
      "web_extra.gist",
      "Fetches an HTTP or HTTPS page and returns Markdown.",
    ),
    languageServers: yes("lsp.sexp", "Configure language servers in lsp.sexp."),
    backgroundShells: yes(
      "Jobs",
      "Commands that outlast a 10 second grace period move to a background job. shell.run can reuse named shell sessions.",
    ),

    // Safety
    asksFirst: yes(
      "Permission modes",
      "(permissions) selects ask, auto, sandboxed or full-access.",
    ),
    osSandbox: yes(
      "Bubblewrap, sandbox-exec",
      "Sandboxed mode uses Bubblewrap on Linux and sandbox-exec on macOS. Windows uses AppContainer.",
    ),

    // Extending
    plugins: yes(
      "Common Lisp",
      "The live runtime can load and modify Lisp code.",
    ),
    hotReload: yes(
      "Live Lisp",
      "Changes can be evaluated in the running Lisp image.",
    ),
    pluginUi: yes(
      "Lisp methods",
      "init.lisp can add commands, keybindings and key handlers.",
    ),
    hooks: no(
      "No tool call or event hook configuration. Extension is through Lisp code.",
    ),
    sdk: some(
      "ACP, run-job",
      "No library API. Drive it from a program with ACP over stdio, HTTP or WebSocket, or run-job for one-shot jobs.",
    ),

    // Interface
    editors: yes(
      "ACP, Emacs",
      "autolith acp serves ACP editors over stdio or WebSocket. emacs/autolith.el adds a sly REPL.",
    ),
    screen: yes(
      "Full screen",
      "Uses the alternate screen with a transcript viewport and a pinned composer.",
    ),
    voiceInput: no("No voice or speech input in the source."),
    nextPrompt: no("The input only shows a static placeholder."),
    latexMath: no("No LaTeX or math rendering in the source."),
    diagrams: yes(
      "Mermaid",
      "Fenced mermaid blocks render in the terminal through Clermaid.",
    ),
  },
} satisfies Review;
