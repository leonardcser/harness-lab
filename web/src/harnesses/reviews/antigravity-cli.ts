import { some, yes, type Review } from "../features";

export default {
  version: "1.5.20",
  month: "2026-11",
  source:
    "https://github.com/google-antigravity/antigravity-cli/releases/tag/1.5.20",
  cells: {
    language: yes("Go", "The Linux agy release contains Go build metadata."),
    nativeBinary: yes(
      "Standalone",
      "The Linux release is a compiled Go executable.",
    ),
    sessionData: yes(
      "Local files",
      "The release notes document saved conversations in ~/.gemini/antigravity-cli/conversations.",
    ),
    license: { level: "no", text: "Proprietary" },
    windows: yes("Native CLI"),
    models: yes(
      "Gemini, custom",
      "The release notes document Gemini API and custom model configuration.",
    ),
    transcriptSearch: some(
      "Full screen",
      "Transcript mode searches the conversation and jumps between prompts.",
    ),
    rewind: some(
      "Chat only",
      "Reopens an earlier prompt for editing and resending without changing files.",
    ),
    planMode: yes("/plan"),
    subagents: yes(),
    backgroundShells: yes("Background tasks"),
    asksFirst: some(
      "Mode-dependent",
      "Agent mode and saved permission rules control when the CLI asks.",
    ),
    osSandbox: some(
      "Platform-dependent",
      "The terminal sandbox can be unavailable depending on the host. Auto mode warns when it cannot use the sandbox.",
    ),
    plugins: yes("Plugin bundles"),
    hooks: yes(),
    editors: yes("ACP", "agy acp exposes the CLI to compatible editors."),
    desktopOrWeb: yes(
      "Both",
      "A separate Antigravity desktop app and a Remote Control browser view are available.",
    ),
    screen: yes("Both", "Full-screen and inline rendering modes."),
    voiceInput: some(
      "Remote Control",
      "The browser view supports voice dictation.",
    ),
  },
} satisfies Review;
