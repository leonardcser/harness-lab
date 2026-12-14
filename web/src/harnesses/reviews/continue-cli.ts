import { no, yes, type Review } from "../features";

export default {
  version: "1.5.47",
  month: "2026-12",
  source: "https://www.npmjs.com/package/@continuedev/cli/v/1.5.47",
  cells: {
    language: yes(
      "TypeScript",
      "The cn command runs bundled JavaScript on Node.js.",
    ),
    nativeBinary: no(),
    license: yes("Apache-2.0"),
    windows: yes("PowerShell, npm"),
    models: yes(
      "Multiple providers",
      "Configure models in ~/.continue/config.yaml.",
    ),
    localModels: yes(
      "Custom endpoint",
      "The OpenAI provider accepts a local apiBase.",
    ),
    planMode: yes("--readonly", "Start with only read-only tools."),
    webFetch: yes("Fetch"),
    backgroundShells: yes(
      "Background jobs",
      "CheckBackgroundJob reads a running job's status.",
    ),
    asksFirst: yes(
      "Tool policies",
      "Override individual tool policies or use --auto to allow all tools.",
    ),
    editors: yes(
      "VS Code, JetBrains",
      "Continue provides separate extensions for both editors.",
    ),
  },
} satisfies Review;
