import { no, some, yes, type Review } from "../features";

export default {
  version: "0.2.3-alpha.3",
  month: "2026-11",
  source:
    "https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.2.3-alpha.3",
  cells: {
    language: yes("TypeScript, Node"),
    nativeBinary: no(
      "The documented installation runs the dsh package on Node.js.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Via Desktop",
      "The Windows desktop package includes dsh.cmd, which runs the same CLI dispatcher.",
    ),
    models: yes(
      "Multiple providers",
      "Supports DeepSeek, third-party providers and custom API endpoints.",
    ),
    localModels: yes(
      "Yes",
      "The provider guide documents self-hosted endpoints, including OpenAI-compatible servers.",
    ),
    sessionData: yes(
      "JSONL",
      "The shipped profiles use per-session JSONL logs, compressed with Zstandard by default.",
    ),
    osSandbox: some(
      "Platform-dependent",
      "The versioned code includes OS filesystem and shell sandbox backends. Available isolation depends on the platform and execution mode.",
    ),
    asksFirst: yes("Approval modes"),
    plugins: yes(
      "Cordis",
      "The harness is built around a plugin architecture.",
    ),
    desktopOrWeb: yes(
      "Web",
      "dsh web serves a local browser interface. This review covers the developer preview.",
    ),
  },
} satisfies Review;
