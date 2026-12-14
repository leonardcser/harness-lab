import { no, yes, type Review } from "../features";

export default {
  version: "0.86.2",
  month: "2026-12",
  source: "https://pypi.org/project/aider-chat/0.86.2/",
  cells: {
    language: yes("Python"),
    nativeBinary: no(),
    license: yes("Apache-2.0"),
    windows: yes("Python"),
    models: yes("Multiple providers", "Aider uses LiteLLM for model access."),
    localModels: yes(
      "Ollama, custom API",
      "Also supports a local OpenAI-compatible API.",
    ),
    sessionData: yes(
      "Markdown",
      "Chat history is stored in .aider.chat.history.md by default.",
    ),
    diffViewer: yes("/diff", "Shows changes since the last message."),
    webFetch: yes("/web", "Fetch a page and add it to the chat."),
    asksFirst: yes(
      "Commands",
      "Asks before running suggested shell commands unless --yes-always is set.",
    ),
    desktopOrWeb: yes(
      "Browser",
      "Launch the optional browser interface with --browser.",
    ),
    vimMode: yes("Prompt", "Enable with --vim."),
    screen: yes("Inline"),
    voiceInput: yes("/voice", "Record and transcribe a prompt."),
  },
} satisfies Review;
