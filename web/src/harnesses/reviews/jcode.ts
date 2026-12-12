import { no, some, yes, type Review } from "../features";

export default {
  version: "1.7.0",
  month: "2026-12",
  source: "https://github.com/1jehuang/jcode/tree/v1.7.0",
  cells: {
    // At a glance
    language: yes("Rust"),
    nativeBinary: yes(),
    license: yes("MIT"),
    windows: yes(
      "Native CLI",
      "Native named pipes and process management, a PowerShell installer, and x64 and ARM64 release assets.",
    ),
    models: yes(
      "Multiple providers",
      "Claude, ChatGPT, OpenRouter, Copilot, Gemini, Bedrock and many API providers, switched with /model.",
    ),
    localModels: yes(
      "Ollama, LM Studio",
      "Both are built-in --provider choices.",
    ),
    sessionData: yes(
      "JSON + JSONL",
      "Each session is a JSON snapshot plus an append-only .journal.jsonl file.",
    ),

    // Sessions
    transcriptSearch: some(
      "Past sessions",
      "The /resume picker searches the full transcripts of all sessions. No search inside the open chat was found.",
    ),
    ephemeralSessions: no(
      "No flag, config key or command to skip saving a session was found.",
    ),
    rewind: some(
      "Chat only",
      "/rewind N truncates the conversation to message N and /rewind undo restores it. File edits stay.",
    ),
    whileItWorks: yes(
      "Both",
      "Enter injects the message at the next safe point. With queue_mode on, Enter queues it for the next turn. Ctrl+Enter uses the other mode.",
    ),
    sideQuestion: yes(
      "/btw",
      "Forks the session into a new window that answers the question while the original keeps working.",
    ),

    // Workflow
    planMode: some(
      "Prompt only",
      "/plan asks the model to plan without editing and shows the plan as a card. Nothing enforces read-only.",
    ),
    goals: yes(
      "Auto-poke",
      "On by default. /poke nudges the model to continue while todos remain incomplete.",
    ),
    diffViewer: some(
      "Agent edits",
      "/diff switches how the agent's edits render: inline, full or in a file pane. It does not show the working tree.",
    ),
    codeReview: yes(
      "/review",
      "Launches a one-shot reviewer session that reports back to the main session.",
    ),
    memory: yes(
      "Local store",
      "The memory tool saves facts and preferences per project or globally, and relevant ones are recalled into later sessions.",
    ),

    // Agent
    subagents: yes(
      "Swarm",
      "The swarm tool spawns teammate agents. /subagent starts one by hand.",
    ),
    webSearch: yes(),
    webFetch: yes(),
    languageServers: no(
      "No lsp tool is registered and no language server config exists.",
    ),
    backgroundShells: yes(
      "bg tool",
      "bash can run in the background, the bg tool manages tasks, and Alt+B sends a running tool to the background.",
    ),

    // Safety
    asksFirst: no(
      "Tools run without a prompt. Only destructive bash commands are held for a justification by the model, and a pre_tool hook can block calls.",
    ),
    osSandbox: no(
      "Commands run unsandboxed. The command risk gate says it is defense in depth, not a sandbox.",
    ),

    // Extending
    hooks: yes(
      "Lifecycle hooks",
      "Config commands run on turn, session and tool events. pre_tool can block a call.",
    ),
    sdk: yes(
      "TypeScript, Rust",
      "The TypeScript SDK and the Rust jcode-sdk crate talk to the harness API over a local socket.",
    ),

    // Interface
    editors: yes("ACP", "jcode acp runs as an Agent Client Protocol adapter."),
    vimMode: no("No vim input mode found. Scroll keys are vim-style only."),
    screen: some(
      "Full screen",
      "The TUI uses the alternate screen. No inline mode was found.",
    ),
    notifications: yes(
      "Desktop",
      "On by default for long turns while the terminal is unfocused. Configure under [notifications].",
    ),
    voiceInput: yes(
      "Dictation",
      "/dictate runs a speech-to-text command. A built-in microphone mode and Jarvis voice mode also exist.",
    ),
    nextPrompt: no(
      "Only slash command suggestions were found. No next-prompt suggestion.",
    ),
    customThemes: yes(
      "Colors",
      "Every color role is set under [display.colors] or with /colors. /colors generate derives a palette from one seed.",
    ),
    latexMath: yes(
      "Image or Unicode",
      "/latex image typesets formulas as PNGs. /latex unicode converts them to text.",
    ),
    diagrams: yes(
      "Mermaid",
      "Rendered to PNGs and shown with the Kitty, Sixel or iTerm2 protocol, or as half blocks.",
    ),
  },
} satisfies Review;
