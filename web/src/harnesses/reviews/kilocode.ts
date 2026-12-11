import { no, some, yes, type Review } from "../features";

export default {
  version: "7.8.40",
  month: "2026-11",
  source: "https://github.com/Kilo-Org/kilocode/tree/v7.8.40",
  cells: {
    language: yes("TypeScript, Bun"),
    nativeBinary: no(
      "The CLI is a Bun executable with its JavaScript runtime included.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Native CLI",
      "The CLI is packaged for Windows as kilo-windows-x64.",
    ),
    models: yes("Multiple providers"),
    localModels: yes(
      "Ollama, LM Studio",
      "Kilo's provider docs cover local endpoints, including LM Studio in the CLI.",
    ),
    tools: some(
      "Varies",
      "The CLI filters some built-ins by model provider and feature settings.",
    ),
    sessionData: yes(
      "SQLite",
      "The CLI stores sessions in its local SQLite database.",
    ),
    planMode: yes("Plan mode"),
    asksFirst: some(
      "Configurable",
      "The CLI has permission rules and an explicit auto-approve switch.",
    ),
    editors: yes(
      "VS Code, JetBrains",
      "Separate editor integrations are maintained in the repository.",
    ),
    desktopOrWeb: some("Web", "The CLI can serve a browser interface."),
  },
} satisfies Review;
