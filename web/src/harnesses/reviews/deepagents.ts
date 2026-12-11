import { no, some, yes, type Review } from "../features";

export default {
  version: "0.2.16",
  month: "2026-11",
  source:
    "https://github.com/langchain-ai/deepagents/tree/deepagents-code%3D%3D0.2.16/libs/code",
  cells: {
    language: yes("Python"),
    nativeBinary: no(
      "The interactive CLI is the deepagents-code Python package.",
    ),
    license: yes("MIT"),
    windows: yes(
      "Via Python",
      "The CLI handles Windows console entry points and adapts local shell hooks for Windows.",
    ),
    sessionData: yes(
      "SQLite",
      "The CLI uses a local LangGraph SQLite checkpointer.",
    ),
    models: yes(
      "Multiple providers",
      "OpenAI, Anthropic and Gemini are installed by default.",
    ),
    localModels: yes(
      "Ollama",
      "The installer offers an Ollama provider extra.",
    ),
    tools: some(
      "Varies",
      "The CLI assembles file, shell and other built-in tools based on the active backend and agent configuration.",
    ),
    memory: yes(
      "Persistent",
      "The harness supports memory across conversations.",
    ),
    webSearch: yes(),
    asksFirst: yes("Tool approvals"),
    osSandbox: some(
      "Remote",
      "Optional remote sandbox backends can isolate commands. This is not the default local execution mode.",
    ),
    sdk: yes("Python", "The CLI is built on the Deep Agents SDK."),
  },
} satisfies Review;
