import { no, some, yes, type Review } from "../features";

export default {
  version: "0.29.0",
  month: "2026-11",
  source: "https://github.com/QwenLM/qwen-code/tree/v0.29.0",
  cells: {
    language: yes("TypeScript, Node"),
    nativeBinary: no("The CLI package requires Node.js 22 or newer."),
    license: yes("Apache-2.0"),
    windows: yes(
      "Via Node.js",
      "The CLI README documents a PowerShell installer.",
    ),
    sessionData: yes(
      "JSONL",
      "Project chat transcripts are stored under ~/.qwen/projects/<project>/chats/.",
    ),
    models: yes(
      "Multiple providers",
      "Supports OpenAI, Anthropic, Gemini and Qwen APIs.",
    ),
    localModels: yes("Ollama, vLLM"),
    planMode: yes("Plan mode"),
    goals: yes("/goal"),
    worktrees: yes(),
    memory: yes("Auto-Memory"),
    subagents: yes(),
    languageServers: some(
      "Experimental",
      "Native language-server integration is opt-in.",
    ),
    asksFirst: yes("Approval modes"),
    osSandbox: some(
      "Configurable",
      "The CLI documents sandbox modes; available isolation depends on the platform and configuration.",
    ),
    hooks: yes("Lifecycle hooks"),
    sdk: yes(),
    editors: yes("IDE integrations, ACP"),
    desktopOrWeb: yes("Both"),
  },
} satisfies Review;
