import { no, some, yes, type Review } from "../features";

export default {
  version: "0.1.18",
  month: "2026-11",
  source: "https://github.com/XiaomiMiMo/MiMo-Code/tree/v0.1.18",
  cells: {
    language: yes("TypeScript, Bun"),
    nativeBinary: no("The standalone CLI bundles Bun."),
    license: yes("MIT"),
    windows: yes(),
    models: yes(
      "MiMo, custom",
      "The TUI accepts custom OpenAI-compatible providers.",
    ),
    localModels: yes(
      "OpenAI-compatible",
      "Custom providers can point the OpenAI-compatible adapter at a local server.",
    ),
    tools: some(
      "Varies",
      "The tool registry filters built-ins by model and agent mode.",
    ),
    sessionData: yes("SQLite"),
    planMode: yes("Plan / Build"),
    goals: yes(
      "/goal",
      "A separate model checks the stopping condition before the session finishes.",
    ),
    memory: yes(
      "SQLite FTS5",
      "Project knowledge and checkpoint state can be injected when a session resumes.",
    ),
    subagents: yes(
      "Built in",
      "The main agent can create and track parallel subagents.",
    ),
    webSearch: yes(),
  },
} satisfies Review;
