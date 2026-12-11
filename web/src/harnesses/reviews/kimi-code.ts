import { no, some, yes, type Review } from "../features";

export default {
  version: "2.8.1",
  month: "2026-11",
  source:
    "https://github.com/MoonshotAI/kimi-code/tree/%40moonshot-ai/kimi-code%402.8.1",
  cells: {
    language: yes("TypeScript, Node"),
    nativeBinary: no("The npm CLI requires Node.js 22.19 or newer."),
    license: yes("MIT"),
    windows: yes(
      "Via Node.js",
      "The CLI README provides a PowerShell installer.",
    ),
    models: yes(
      "Multiple providers",
      "Supports Kimi, Anthropic, Gemini, and custom OpenAI-compatible providers.",
    ),
    localModels: yes(
      "OpenAI-compatible",
      "The OpenAI Chat Completions provider takes a custom base URL and API key.",
    ),
    sessionData: yes(
      "JSONL",
      "Session records include the main agent and each subagent.",
    ),
    subagents: yes(
      "Built in",
      "Coder, explore and plan subagents run in isolated conversation contexts.",
    ),
    asksFirst: yes("Approval modes"),
    hooks: yes("Lifecycle hooks"),
    editors: yes("ACP, VS Code"),
    desktopOrWeb: yes(
      "Desktop",
      "The desktop app is a separate package from the reviewed CLI.",
    ),
    screen: some(
      "Both",
      "Regular mode uses the terminal scrollback. Full screen is experimental.",
    ),
  },
} satisfies Review;
