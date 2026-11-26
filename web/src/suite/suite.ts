// The results of one run of the suite, which tests each agent as a black box:
// it plays the model provider and watches the requests and tool calls that
// come back. The data step copies the export from runs/.
import data from "../data/suite.json";
import { SITE_PATH } from "../lib/site";

/** How strict a check is, written as a rule about the agent. */
export type Level = "required" | "recommended" | "optional" | "info";
export type Result =
  "pass" | "fail" | "gap" | "unsupported" | "label" | "skip" | "error";

export type Check = {
  id: string;
  title: string;
  level: Level;
  description: string;
  variants: string[];
};

/** One case: a scenario variant on one agent, over one wire API, tool source
 * and frontend. A case gives a row for each check that judges it. */
export type Row = {
  harness: string;
  api: "chat" | "responses" | "anthropic";
  tools: "mcp" | "native" | "none";
  /** Headless, or the agent's interactive UI in a terminal. */
  frontend: "headless" | "tui";
  /** The scenario and variant that ran, such as "tools.sequence/default". */
  case: string;
  check: string;
  variant: string;
  result: Result;
  summary: string;
  detail: string;
};

/** One case of the spec: a check the suite measures, or a planned or
 * unmeasurable case, with its text. */
export type SpecCase =
  | { status: "done"; check: string }
  | { status: "planned" | "out of scope"; text: string };
export type SpecSection = { number: string; title: string; cases: SpecCase[] };
/** An area of SPEC.md, such as "5 MCP", with its sections. */
export type SpecArea = {
  number: string;
  title: string;
  intro: string;
  sections: SpecSection[];
};

export type Suite = {
  /** The name of the run, such as its date. */
  id: string;
  run: { started: string; commit: string | null };
  harnesses: Record<
    string,
    {
      version: string;
      runs_in: string | null;
      title: string;
      repo: string | null;
      /** What comes before the version in a release tag. */
      tag_prefix: string;
    }
  >;
  checks: Check[];
  spec: SpecArea[];
  rows: Row[];
};

export const SUITE = data as unknown as Suite;
/** The agents of the run, in name order, which every table follows. */
export const AGENTS = Object.keys(SUITE.harnesses).sort();

export const repoOf = (agent: string): string | undefined =>
  SUITE.harnesses[agent]?.repo ?? undefined;

/** The GitHub page of a version: its commit for a build between releases,
 * or else its release. */
export function releaseUrl(agent: string, version: string): string | undefined {
  const harness = SUITE.harnesses[agent];
  if (!harness?.repo) return undefined;
  const commit = version.match(/-([0-9a-f]{7,})$/)?.[1];
  return commit
    ? `${harness.repo}/commit/${commit}`
    : `${harness.repo}/releases/tag/${harness.tag_prefix}${version}`;
}
/** The day the run started, as YYYY-MM-DD. */
export const RUN_DATE = SUITE.run.started.slice(0, 10);
/** The page of this run, which stays when newer runs come. */
export const PERMALINK = `${SITE_PATH}suite/runs/${SUITE.id}/`;
/** The cases that ran: an agent, frontend, API, tool source and scenario. */
export const CASES = new Set(
  SUITE.rows
    .filter((r) => r.result !== "skip")
    .map((r) => `${r.harness}/${r.frontend}/${r.api}/${r.tools}/${r.case}`),
).size;

export const LEVELS: { level: Level; title: string; description: string }[] = [
  {
    level: "required",
    title: "Required",
    description:
      "Rules every agent must keep, such as: a tool runs once, every result comes back, every request is one the real API accepts. Each check passes or fails.",
  },
  {
    level: "recommended",
    title: "Recommended",
    description:
      "What a careful agent should do, such as wait as long as the provider asks. A gap is a missing safeguard, not a failure.",
  },
  {
    level: "optional",
    title: "Optional",
    description:
      "What an agent may support, such as images from tools. Not supported is fine; supported but broken is a fail.",
  },
  {
    level: "info",
    title: "Info",
    description:
      "What each agent does where there is no single right answer, such as how it clips a long tool result.",
  },
];

/** The levels that judge an agent. Info only describes what agents do. */
export const GRADED: Level[] = LEVELS.map((l) => l.level).filter(
  (l) => l !== "info",
);

/** Each check by its ID. */
export const CHECKS = new Map(SUITE.checks.map((c) => [c.id, c]));

/** The cases of a section that the site shows: those the suite checks and
 * those it plans, not those no black-box test can see. */
export const shownCases = (section: SpecSection) =>
  section.cases.filter((c) => c.status !== "out of scope");

/** Each check's number on the site, such as "3.2.1". */
export const NUMBERS = new Map<string, string>(
  SUITE.spec.flatMap((area) =>
    area.sections.flatMap((section) =>
      shownCases(section).flatMap((item, n) =>
        item.status === "done"
          ? [[item.check, `${section.number}.${n + 1}`] as [string, string]]
          : [],
      ),
    ),
  ),
);
const ORDER = [...NUMBERS.keys()];
const order = (check: Check) => ORDER.indexOf(check.id);

export type Tone =
  "pass" | "fail" | "gap" | "unsupported" | "label" | "error" | "none";

/** The state of one cell: the rows of one variant on one agent, joined. */
export type Cell = {
  tone: Tone;
  text: string;
  rows: Row[];
  /** The TUI gave another answer than headless. */
  tuiDiffers: boolean;
};

// The worst result of a cell decides its tone.
const WORST: Result[] = ["error", "fail", "gap", "pass", "unsupported"];

function summaries(rows: Row[]): Set<string> {
  return new Set(rows.map((r) => r.summary));
}

export function cellOf(rows: Row[]): Cell {
  const measured = rows.filter((r) => r.result !== "skip");
  const tui = measured.filter((r) => r.frontend === "tui");
  const headless = measured.filter((r) => r.frontend === "headless");
  const tuiDiffers =
    tui.length > 0 &&
    headless.length > 0 &&
    [...summaries(tui)].sort().join() !==
      [...summaries(headless)].sort().join();
  const cell = (tone: Tone, text: string): Cell => ({
    tone,
    text,
    rows,
    tuiDiffers,
  });
  if (!measured.length) return cell("none", "not measured");
  if (measured.every((r) => r.result === "label")) {
    const labels = summaries(measured);
    return cell("label", labels.size === 1 ? measured[0]!.summary : "varies");
  }
  const worst = WORST.find((w) => measured.some((r) => r.result === w))!;
  const some = measured.filter((r) => r.result === worst);
  const part =
    some.length === measured.length
      ? ""
      : ` in ${some.length} of ${measured.length}`;
  if (worst === "error") return cell("error", "suite error");
  if (worst === "fail") return cell("fail", `fail${part}`);
  if (worst === "gap")
    return cell(
      "gap",
      summaries(some).size === 1 && !part ? some[0]!.summary : `gap${part}`,
    );
  if (worst === "pass") {
    const passes = measured.filter((r) => r.result === "pass");
    const text = summaries(passes).size === 1 ? passes[0]!.summary : "pass";
    const shown = text;
    return cell(
      "pass",
      passes.length < measured.length ? `${shown}${part}` : shown,
    );
  }
  return cell("unsupported", "not supported");
}

/** The rows of each (check, variant, agent). */
export function index(rows: Row[]): Map<string, Row[]> {
  const found = new Map<string, Row[]>();
  for (const row of rows) {
    const key = `${row.check}/${row.variant}/${row.harness}`;
    found.set(key, [...(found.get(key) ?? []), row]);
  }
  return found;
}

/** The joined cell of every variant of a check on one agent. */
export function checkCell(
  check: Check,
  agent: string,
  cells: Map<string, Row[]>,
): Cell {
  return cellOf(
    check.variants.flatMap((v) => cells.get(`${check.id}/${v}/${agent}`) ?? []),
  );
}

/** What a problem is: a fail (or a suite error, which needs a look as much)
 * or a gap. */
export type Problem = { check: Check; tone: "fail" | "gap" };

/** Per agent: the judged variants by outcome, and each check with a variant
 * that failed or has a gap, fails first, each in the order of the spec. */
export function summaryOf(agent: string, cells: Map<string, Row[]>) {
  const count = { pass: 0, fail: 0, gap: 0, unsupported: 0 };
  const worst = new Map<Check, Problem["tone"]>();
  for (const check of SUITE.checks)
    for (const variant of check.variants) {
      const { tone } = cellOf(
        cells.get(`${check.id}/${variant}/${agent}`) ?? [],
      );
      if (tone === "none" || tone === "label") continue;
      const kind = tone === "error" ? "fail" : tone;
      count[kind] += 1;
      if (kind === "fail" || (kind === "gap" && worst.get(check) !== "fail"))
        worst.set(check, kind);
    }
  const problems = [...worst]
    .map(([check, tone]) => ({ check, tone }))
    .sort(
      (a, b) =>
        Number(a.tone === "gap") - Number(b.tone === "gap") ||
        order(a.check) - order(b.check),
    );
  return { count, problems };
}

/** The rows of a cell with the same result and summary, joined, with where
 * each ran, such as "Chat, MCP tool, TUI". Details often differ only in a
 * port or a time, so an outcome keeps the first, and where it is from when
 * the others differ. */
export type Outcome = Pick<Row, "result" | "summary" | "detail"> & {
  places: string[];
  example?: string;
};

const PLACE_API: Record<Row["api"], string> = {
  chat: "Chat",
  responses: "Responses",
  anthropic: "Anthropic",
};
const PLACE_TOOLS: Record<Row["tools"], string> = {
  mcp: "MCP tool",
  native: "own tool",
  none: "",
};

export function outcomesOf(rows: Row[]): Outcome[] {
  const found = new Map<string, Outcome>();
  // A check that every scenario feeds also says which scenario ran.
  const named = new Set(rows.map((r) => r.case)).size > 1;
  for (const row of rows) {
    const key = JSON.stringify([row.result, row.summary]);
    const place = [
      named ? row.case : "",
      PLACE_API[row.api],
      PLACE_TOOLS[row.tools],
      row.frontend === "tui" ? "TUI" : "",
    ]
      .filter(Boolean)
      .join(", ");
    const outcome = found.get(key);
    if (!outcome) {
      found.set(key, { ...row, places: [place] });
      continue;
    }
    outcome.places.push(place);
    if (row.detail !== outcome.detail) outcome.example = outcome.places[0];
  }
  return [...found.values()];
}

/** The box of each tone, as classes. */
export const BOX: Record<Tone, string> = {
  pass: "bg-pass/12 text-pass",
  fail: "bg-remove/14 text-remove font-medium",
  error: "bg-remove/14 text-remove italic",
  gap: "bg-gap/15 text-gap",
  unsupported: "bg-soft text-faint",
  label: "bg-accent/8 text-fg dark:bg-accent/16",
  none: "text-faint",
};

/** The rows of each (check, variant, agent). */
export const CELLS = index(SUITE.rows);

/** The cell of one variant of a check on one agent. */
export const cellAt = (check: Check, variant: string, agent: string): Cell =>
  cellOf(CELLS.get(`${check.id}/${variant}/${agent}`) ?? []);

// A case's own result, as the tone of its box; worst first.
export const SEVERITY: Result[] = [
  "fail",
  "error",
  "gap",
  "unsupported",
  "label",
  "pass",
  "skip",
];
// Results whose detail, the reason, gets a block of its own.
export const PROBLEMS: Result[] = ["fail", "error", "gap"];
export const RESULT_TONE: Record<Result, Tone> = {
  fail: "fail",
  error: "error",
  gap: "gap",
  unsupported: "unsupported",
  label: "label",
  pass: "pass",
  skip: "none",
};
