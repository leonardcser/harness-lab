import { no, some, yes, type Review } from "../features";

export default {
  version: "3.1.5",
  month: "2026-11",
  source: "https://github.com/mistralai/mistral-vibe/tree/v3.1.5",
  cells: {
    language: yes(
      "Python, Rust",
      "The CLI package and agent code use Python; the terminal client includes Rust.",
    ),
    nativeBinary: no("The CLI package needs Python 3.12 or newer."),
    license: yes("Apache-2.0"),
    windows: yes("Via uv"),
    models: yes(
      "Mistral, custom",
      "Use a Mistral account, an API key, or a configured compatible endpoint.",
    ),
    localModels: yes(
      "llama.cpp",
      "The built-in Vibe guide shows a local llama.cpp server as a provider.",
    ),
    tools: some(
      "Varies",
      "Built-in shell tools differ between platforms and execution modes.",
    ),
    sessionData: yes(
      "Local files",
      "The CLI saves sessions under ~/.vibe/logs/session/ by default.",
    ),
    asksFirst: some(
      "Configurable",
      "Vibe asks before sensitive commands and edits unless approval settings allow them.",
    ),
  },
} satisfies Review;
