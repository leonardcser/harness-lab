import { some, yes, type Review } from "../features";

export default {
  version: "0.104.0",
  month: "2026-11",
  source: "https://github.com/charmbracelet/crush/tree/v0.104.0",
  cells: {
    language: yes("Go"),
    nativeBinary: yes(),
    license: yes(
      "FSL-1.1-MIT",
      "Functional Source License with a future MIT grant.",
    ),
    windows: yes(),
    models: yes(
      "Multiple providers",
      "Includes configurable OpenAI-compatible providers.",
    ),
    localModels: yes("Ollama"),
    tools: some(
      "Varies",
      "The default tool set includes file, shell and search tools, with extra tools for interactive mode and configured language servers.",
    ),
    sessionData: yes("SQLite"),
    languageServers: yes("LSP"),
    asksFirst: some(
      "Configurable",
      "The CLI prompts for protected tools; permission rules can allow calls.",
    ),
    hooks: yes(),
  },
} satisfies Review;
