import { no, some, tools, yes, type Review } from "../features";

export default {
  version: "2.4.6",
  month: "2026-12",
  source: "https://pypi.org/project/mini-swe-agent/2.4.6/",
  cells: {
    language: yes("Python"),
    nativeBinary: no(),
    license: yes("MIT"),
    models: yes(
      "Multiple providers",
      "The default model adapter uses LiteLLM.",
    ),
    localModels: yes(
      "Custom endpoint",
      "Use an OpenAI-compatible model with OPENAI_API_BASE.",
    ),
    tools: tools("bash"),
    sessionData: yes(
      "JSON",
      "Saves the trajectory to last_mini_run.traj.json by default.",
    ),
    asksFirst: yes("Commands", "Use --yolo to skip confirmation."),
    osSandbox: some(
      "Optional isolation",
      "The default environment runs locally. Other environments include Docker and Bubblewrap.",
    ),
    screen: yes("Inline"),
    sdk: yes(
      "Python",
      "Use the agent, model and environment classes directly.",
    ),
  },
} satisfies Review;
