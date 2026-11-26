// The title and description of each page, for search results and link
// previews. Titles name what a reader searches for; descriptions say what the
// page shows.
import type { StudyId } from "./route";

export type Meta = { title: string; description: string };

export const HOME: Meta = {
  title: "AI Coding Agent Comparison",
  description:
    "Compare resource use, test results and Git history for Claude Code, Codex, opencode, pi, omp, fx and smelt. The data and code are open.",
};

/** The pages of each study, by the page's path in the study, "" for its
 * first. */
export const META: Record<StudyId, Record<string, Meta>> = {
  bench: {
    "": {
      title: "Coding agent resource benchmark",
      description:
        "Compare startup time, memory, CPU time, session data and install size for coding agents running the same scripted workloads.",
    },
    agents: {
      title: "Coding agent features compared",
      description:
        "What Claude Code, Codex, opencode, pi, omp, fx and smelt support, side by side, next to what they cost your machine.",
    },
    methodology: {
      title: "How the coding agent resource benchmark works",
      description:
        "A scripted model gives each coding agent the same work, in the same container on reserved cores, while the host measures time, memory, CPU and disk.",
    },
  },
  suite: {
    "": {
      title: "Coding agent behavior test suite",
      description:
        "Compare how coding agents handle retries, streaming, tool calls and failures in a controlled test suite.",
    },
    methodology: {
      title: "How the coding agent test suite works",
      description:
        "The suite plays the model provider and the tools, adds faults, and checks the requests and tool calls that each coding agent sends.",
    },
  },
  codebase: {
    "": {
      title: "Coding agent codebase analysis",
      description:
        "Track size, languages, tests and commit activity in open-source coding agents using their Git history, updated weekly.",
    },
    size: {
      title: "Coding agent codebase size",
      description:
        "Source lines, test lines, comments and languages over time in the repositories of open-source coding agents.",
    },
    activity: {
      title: "Coding agent commit activity",
      description:
        "Commits per week, commit types, lines changed and the hour of day of commits in open-source coding agents.",
    },
    structure: {
      title: "Coding agent codebase structure",
      description:
        "Code by folder, lines per file and files over 1,000 lines in the repositories of open-source coding agents.",
    },
    history: {
      title: "Age of code in coding agents",
      description:
        "How long lines of code survive, and which files change the most, in open-source coding agents.",
    },
    methodology: {
      title: "How the coding agent codebase analysis works",
      description:
        "How lines are counted and classed as source, tests, comments or generated code, and how the weekly collection runs.",
    },
  },
};
