import { some, yes, type Review } from "../features";

export default {
  version: "1.61.1",
  month: "2026-11",
  source: "https://github.com/aaif-goose/goose/tree/v1.61.1",
  cells: {
    language: yes(
      "Rust",
      "The CLI and agent backend are Rust; the desktop app is separate.",
    ),
    nativeBinary: yes(),
    license: yes("Apache-2.0"),
    windows: yes(),
    models: yes(
      "Multiple providers",
      "Local and remote providers are documented upstream.",
    ),
    localModels: yes(
      "In-process",
      "Supported local models can run without a separate inference server.",
    ),
    tools: some(
      "Varies",
      "The Developer extension is enabled by default. Other built-in tools depend on enabled extensions and the session configuration.",
    ),
    sessionData: yes("SQLite"),
    asksFirst: some(
      "Mode-dependent",
      "Goose's modes range from manual approval to automatic execution.",
    ),
    plugins: yes("Extensions", "Built-in extensions and MCP servers."),
    sdk: yes(
      "Rust, ACP",
      "The reusable Rust components are published as oi-kit. The CLI also runs as an ACP subprocess.",
    ),
    editors: yes("ACP"),
    desktopOrWeb: yes("Desktop"),
  },
} satisfies Review;
