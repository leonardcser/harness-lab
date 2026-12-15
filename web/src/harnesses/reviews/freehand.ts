import { no, tools, yes, type Review } from "../features";

export default {
  version: "0.1.5",
  month: "2026-12",
  source: "https://pypi.org/project/freehand-ai/0.1.5/",
  cells: {
    language: yes("Python"),
    nativeBinary: no(),
    license: yes("MIT"),
    windows: no("Use Linux under WSL2. Native Windows is not supported."),
    models: yes("Multiple providers"),
    localModels: yes(
      "Custom endpoint",
      "Use --provider openai-chat with --api-base and --api-key-env.",
    ),
    tools: tools("bash"),
    sessionData: yes(
      "JSON",
      "Each session keeps its conversation in transcript.json.",
    ),
    transcriptSearch: yes("Ctrl-F"),
    rewind: yes(
      "Esc Esc",
      "Rewind to an earlier message or use /undo to restore files.",
    ),
    whileItWorks: yes("Steer", "Enter sends a message at the next step."),
    diffViewer: yes("/diff"),
    asksFirst: no(
      "Folder trust controls project instructions and skills, not command approval.",
    ),
    osSandbox: no("Commands run with your account's permissions."),
    hooks: yes("Shell commands", "A pre_bash hook can refuse a command."),
    desktopOrWeb: yes(
      "Web",
      "Run freehand web to open the local browser interface.",
    ),
    vimMode: yes("/vim"),
    screen: yes("Full screen"),
  },
} satisfies Review;
