// The title and description of each page, for search results and link
// previews. Titles name what a reader searches for; descriptions say what the
// page shows.
import type { StudyId } from "./route";

export type Meta = { title: string; description: string };

export const HOME: Meta = {
  title: "AI Coding Harness Comparison",
  description:
    "Compare resource use, test results and Git history for Claude Code, Codex, opencode, pi, omp, fx and smelt. The data and code are open.",
};

export const HARNESSES_META: Meta = {
  title: "Coding harness features compared",
  description:
    "Compare coding harness features side by side, from supported platforms and tools to day-to-day workflows.",
};

/** The pages of each study, by the page's path in the study, "" for its
 * first. */
export const META: Record<StudyId, Record<string, Meta>> = {
  bench: {
    "": {
      title: "Coding harness resource benchmark",
      description:
        "Compare startup time, memory, CPU time, session data and install size for coding harnesses running the same scripted workloads.",
    },
    methodology: {
      title: "How the coding harness resource benchmark works",
      description:
        "A scripted model gives each coding harness the same work, in the same container on reserved cores, while the host measures time, memory, CPU and disk.",
    },
  },
  suite: {
    "": {
      title: "Coding harness behavior test suite",
      description:
        "Compare how coding harnesses handle retries, streaming, tool calls and failures in a controlled test suite.",
    },
    methodology: {
      title: "How the coding harness test suite works",
      description:
        "The suite plays the model provider and the tools, adds faults, and checks the requests and tool calls that each coding harness sends.",
    },
  },
  codebase: {
    "": {
      title: "Coding harness codebase analysis",
      description:
        "Track size, languages, tests and commit activity in open-source coding harnesses using their Git history, updated weekly.",
    },
    size: {
      title: "Coding harness codebase size",
      description:
        "Source lines, test lines, comments and languages over time in the repositories of open-source coding harnesses.",
    },
    activity: {
      title: "Coding harness commit activity",
      description:
        "Commits per week, commit types, lines changed and the hour of day of commits in open-source coding harnesses.",
    },
    structure: {
      title: "Coding harness codebase structure",
      description:
        "Code by folder, lines per file and files over 1,000 lines in the repositories of open-source coding harnesses.",
    },
    history: {
      title: "Age of code in coding harnesses",
      description:
        "How long lines of code survive, and which files change the most, in open-source coding harnesses.",
    },
    methodology: {
      title: "How the coding harness codebase analysis works",
      description:
        "How lines are counted and classed as source, tests, comments or generated code, and how the weekly collection runs.",
    },
  },
};
