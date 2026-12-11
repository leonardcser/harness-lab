import { no, some, yes, type Review } from "../features";

export default {
  version: "1.23.0",
  month: "2026-11",
  source: "https://docs.factory.ai/cli/getting-started/overview",
  cells: {
    language: yes(
      "JavaScript, Bun",
      "The Linux release bundles JavaScript and the Bun runtime. The original source language isn't public.",
    ),
    nativeBinary: no("Droid ships as an executable with Bun bundled."),
    localModels: yes(
      "Yes",
      "Factory documents local Ollama and LM Studio endpoints.",
    ),
    tools: some(
      "Varies",
      "The documented droid exec --list-tools command lists tools for the selected model.",
    ),
    sessionData: yes(
      "JSONL",
      "Factory's hooks reference shows JSONL transcript files under ~/.factory/projects/.",
    ),
    license: yes(
      "Proprietary",
      "Factory publishes the CLI binary and docs, not the harness source.",
    ),
    windows: yes("Native CLI"),
    models: yes(
      "Multiple providers",
      "The CLI supports Factory models and custom providers.",
    ),
    planMode: yes("Spec mode"),
    diffViewer: yes("TUI diffs"),
    subagents: yes(
      "Custom Droids",
      "The CLI can delegate scoped tasks or run multi-agent Missions.",
    ),
    asksFirst: some(
      "Mode-dependent",
      "The interactive CLI has approval workflows; autonomy settings control which actions are approved.",
    ),
    plugins: yes(
      "Plugin bundles",
      "Bundles can include commands, droids, skills and hooks.",
    ),
    hooks: yes(),
    editors: yes("ACP", "Factory documents JetBrains and Zed integrations."),
  },
} satisfies Review;
