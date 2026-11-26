import { SITE_PATH } from "./site.ts";

// The studies and their pages. Each page is a static file at its own path;
// a query holds view settings and a fragment an element of the page.

export const STUDIES = [
  {
    id: "bench",
    title: "Resources",
    question: "What do they cost your machine?",
    pages: [
      ["", "Results"],
      ["agents", "Agents"],
      ["methodology", "Method"],
    ],
  },
  {
    id: "suite",
    title: "Suite",
    question: "How do the agents behave?",
    pages: [
      ["", "Results"],
      ["methodology", "Method"],
    ],
  },
  {
    id: "codebase",
    title: "Codebase",
    question: "How do they grow?",
    pages: [
      ["", "Results"],
      ["size", "Size"],
      ["activity", "Activity"],
      ["structure", "Structure"],
      ["history", "History"],
      ["methodology", "Method"],
    ],
  },
] as const;

export type Study = (typeof STUDIES)[number];
export type StudyId = Study["id"];

/** The folder of a study in the URL. */
export const slug = (id: StudyId) => (id === "bench" ? "resources" : id);

/** The path of a page of a study, or of the home page, with `params` as its
 * query; the param `at` is the fragment, an element of the page. */
export function href(
  study: StudyId | null,
  page = "",
  params: Record<string, string> = {},
): string {
  const { at, ...settings } = params;
  const query = new URLSearchParams(settings).toString().replaceAll("%2C", ",");
  const path = study ? `${slug(study)}/${page ? `${page}/` : ""}` : "";
  return `${SITE_PATH}${path}${query ? `?${query}` : ""}${at ? `#${encodeURIComponent(at)}` : ""}`;
}

export const studyOf = (id: StudyId): Study =>
  STUDIES.find((s) => s.id === id)!;
