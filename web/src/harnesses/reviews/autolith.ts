import { some, yes, type Review } from "../features";

export default {
  version: "0.72.2",
  month: "2026-11",
  source: "https://github.com/lambda-symbolics/autolith/tree/v0.72.2",
  cells: {
    language: yes("Common Lisp"),
    nativeBinary: yes(
      "Standalone",
      "Published as a standalone executable with its Lisp image.",
    ),
    license: yes("ISC"),
    windows: yes("x64"),
    models: yes(
      "Multiple providers",
      "Channels can use different models and reasoning settings.",
    ),
    tools: some(
      "Varies",
      "Tool registration depends on the active execution context, including nested inference frames.",
    ),
    sessionData: yes(
      "S-expressions",
      "The conversation store writes conversation.sexp files.",
    ),
    goals: yes(
      "Yes",
      "Persistent plans, verification criteria and scheduled continuations.",
    ),
    memory: yes(
      "Persistent",
      "Channels retain knowledge and state across tasks.",
    ),
    subagents: yes(
      "Channels",
      "Persistent agents coordinate through a world of channels.",
    ),
    plugins: yes(
      "Common Lisp",
      "The live runtime can load and modify Lisp code.",
    ),
    hotReload: yes(
      "Live Lisp",
      "Changes can be evaluated in the running Lisp image.",
    ),
  },
} satisfies Review;
