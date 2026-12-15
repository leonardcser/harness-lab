import { no, yes, type Review } from "../features";

export default {
  version: "1.16.0",
  month: "2026-12",
  source: "https://pypi.org/project/openhands/1.16.0/",
  cells: {
    language: yes(
      "Python",
      "OpenHands CLI is no longer actively maintained. The project recommends Agent Canvas, a separate app.",
    ),
    nativeBinary: no(),
    license: yes("MIT"),
    models: yes("Multiple providers"),
    localModels: yes(
      "Custom endpoint",
      "Use --override-with-envs with LLM_MODEL, LLM_BASE_URL and LLM_API_KEY.",
    ),
    asksFirst: yes(
      "Actions",
      "The CLI also offers automatic approval and LLM-based review.",
    ),
    subagents: yes("Task", "The task tool delegates work to another agent."),
    sdk: yes("Python"),
    editors: yes("ACP", "Run openhands acp to connect an ACP client."),
    desktopOrWeb: yes(
      "Web",
      "openhands web serves the terminal interface in a browser.",
    ),
    screen: yes("Full screen", "Textual terminal interface."),
  },
} satisfies Review;
