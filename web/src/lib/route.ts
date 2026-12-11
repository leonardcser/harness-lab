import { SITE_PATH } from "./site.ts";

// The studies and their pages. Each page is a static file at its own path;
// a query holds view settings and a fragment an element of the page.

export const HARNESSES_PATH = `${SITE_PATH}harnesses/`;

export const STUDIES = [
  {
    id: "bench",
    title: "resources",
    question: "What do they cost your machine?",
    pages: [
      ["", "Results"],
      ["methodology", "Method"],
    ],
  },
  {
    id: "suite",
    title: "suite",
    question: "How do they behave?",
    pages: [
      ["", "Results"],
      ["methodology", "Method"],
    ],
  },
  {
    id: "codebase",
    title: "codebase",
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

/** Top-level destinations. Harnesses is a directory, not a benchmark study. */
export type SectionId = StudyId | "harnesses";
export const SECTIONS = [
  {
    id: "harnesses" as const,
    title: "harnesses",
    question: "What do they support?",
    path: HARNESSES_PATH,
  },
  ...STUDIES.map(({ id, title, question }) => ({
    id,
    title,
    question,
    path: href(id),
  })),
];
export const sectionOf = (id: SectionId) =>
  SECTIONS.find((section) => section.id === id)!;
