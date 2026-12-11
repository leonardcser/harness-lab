import { no, some, yes, type Review } from "../features";

export default {
  version: "3.0.76",
  month: "2026-11",
  source: "https://github.com/cline/cline/tree/cli-v3.0.76/apps/cli",
  cells: {
    language: yes("TypeScript"),
    nativeBinary: no(
      "The CLI is a standalone Bun bundle, with the JavaScript runtime included.",
    ),
    license: yes("Apache-2.0"),
    windows: yes("x64, ARM64"),
    models: yes(
      "Multiple providers",
      "The CLI shares providers with the editor integration and accepts subscription logins, API keys and compatible endpoints.",
    ),
    localModels: yes("Ollama, LM Studio"),
    sessionData: yes(
      "SQLite",
      "The CLI creates its session service with SqliteSessionStore.",
    ),
    rewind: yes(
      "Checkpoints",
      "The terminal includes a checkpoint picker and restore confirmation.",
    ),
    planMode: yes("Plan / Act"),
    asksFirst: some(
      "Interactive",
      "The interactive terminal has approval prompts. One-shot mode defaults to auto-approval, which can be disabled.",
    ),
    editors: yes(
      "ACP, VS Code",
      "The CLI exposes ACP and Cline ships a separate VS Code integration.",
    ),
  },
} satisfies Review;
