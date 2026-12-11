import { yes, type Review } from "../features";

export default {
  version: "1.1.7",
  month: "2026-11",
  source: "https://github.com/1jehuang/jcode/tree/v1.1.7",
  cells: {
    language: yes("Rust"),
    nativeBinary: yes(),
    license: yes("MIT"),
    windows: yes(
      "Native CLI",
      "The release includes a native Windows build and PowerShell installer.",
    ),
    localModels: yes(
      "OpenAI-compatible",
      "The provider docs give an example using a local Ollama endpoint.",
    ),
    sessionData: yes(
      "JSON + JSONL",
      "Sessions use JSON snapshots and append-only JSONL journals.",
    ),
    models: yes(
      "Multiple providers",
      "The README documents Claude, ChatGPT and other login and API options.",
    ),
    subagents: yes(
      "Swarm",
      "Agents can spawn teammates and the local server coordinates sessions in the same repository.",
    ),
  },
} satisfies Review;
