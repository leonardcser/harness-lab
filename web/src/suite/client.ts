// The reader's side of the results page, on the static markup of
// Results.svelte: filters, expandable rows, and sticky section labels.
import { chrome } from "../lib/chrome";
import { common, summarize } from "./summary";
import type { Tone } from "./suite";

const root = document.querySelector<HTMLElement>(".results")!;
const all = <T extends HTMLElement>(
  selector: string,
  from: ParentNode = root,
) => [...from.querySelectorAll<T>(selector)];

const levelBoxes = all<HTMLInputElement>("input[data-level]", document);
const differsBox = document.querySelector<HTMLInputElement>("[data-differs]")!;

const commonBox = root.querySelector<HTMLInputElement>("[data-common]")!;
const noMatches = root.querySelector<HTMLElement>("[data-no-matches]")!;
const variants = all("tr.variant").map((row) => ({
  row,
  check: row.closest("tbody")!.dataset.check!,
  level: row.closest("tbody")!.dataset.level!,
  cells: all("td[data-harness]", row).map(({ dataset }) => ({
    agent: dataset.harness!,
    tone: dataset.tone as Tone,
    text: dataset.text!,
  })),
}));

/** Mark what the filters hide: levels, rows where the shown agents agree, and
 * what is left empty by that. The planned cases show only unfiltered. */
function filter() {
  const levels = new Set(
    levelBoxes.filter((box) => box.checked).map((box) => box.dataset.level),
  );
  const differs = differsBox.checked;
  const filtered =
    differs ||
    commonBox.checked ||
    levelBoxes.some((box) => !box.checked && "graded" in box.dataset);
  const hide = new Set(
    (document.documentElement.dataset.hide ?? "").split(" "),
  );
  const scores = new Map<string, { check: string; tone: Tone }[]>();
  let matches = 0;
  let total = 0;
  for (const { row, check, level, cells } of variants) {
    const shown = cells.filter((c) => !hide.has(c.agent));
    const off =
      !shown.length ||
      !levels.has(level) ||
      (commonBox.checked && !common(shown.map((c) => c.tone))) ||
      (differs && new Set(shown.map((c) => c.text)).size <= 1);
    row.toggleAttribute("data-off", off);
    if (off) continue;
    matches++;
    if (level === "info") continue;
    total++;
    for (const { agent, tone } of shown) {
      if (!scores.has(agent)) scores.set(agent, []);
      scores.get(agent)!.push({ check, tone });
    }
  }
  noMatches.hidden =
    matches > 0 ||
    document.documentElement.hasAttribute("data-empty-selection");
  const denominator = root.querySelector<HTMLElement>("[data-total]")!;
  denominator.textContent = String(total);
  denominator.parentElement!.hidden = !total;
  updateSummary(scores, total);
  for (const area of all("section.area")) {
    let any = false;
    const groups = new Map<string, { head?: HTMLElement; any: boolean }>();
    const group = (id: string) =>
      groups.get(id) ?? groups.set(id, { any: false }).get(id)!;
    for (const body of all("tbody[data-kind]", area)) {
      const { kind, group: id } = body.dataset;
      if (kind === "section") {
        group(id!).head = body;
        continue;
      }
      const off =
        kind === "planned"
          ? filtered
          : !levels.has(body.dataset.level) ||
            all("tr.variant", body).every((row) =>
              row.hasAttribute("data-off"),
            );
      body.toggleAttribute("data-off", off);
      if (!off) group(id!).any = any = true;
    }
    for (const { head, any } of groups.values())
      head?.toggleAttribute("data-off", !any);
    area.toggleAttribute("data-off", !any);
  }
  track();
}

commonBox.addEventListener("change", filter);

// Per area, the section whose rows are under the sticky header now: the last
// section title that scrolled wholly under the header. Its top alone would
// flicker: before the header sticks, the first title's top meets the header's
// bottom.
let frame = 0;
function track() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const found = new Map<string, string>();
    for (const section of all("tbody[data-section]:not([data-off])")) {
      const head = section
        .closest("section")!
        .querySelector<HTMLElement>(".head")!;
      if (
        section.getBoundingClientRect().bottom <=
        head.getBoundingClientRect().bottom
      )
        found.set(section.dataset.area!, section.dataset.section!);
    }
    for (const area of all("section.area")) {
      const current = area.querySelector<HTMLElement>(".current")!;
      const text = found.get(area.dataset.area!) ?? " ";
      if (current.textContent !== text) current.textContent = text;
    }
  });
}

// The evidence of each check is a fragment of rows, fetched once, on the first
// pointer or focus on one of its rows or when one opens.
const base = root.dataset.evidence!;
const fragments = new Map<string, Promise<Map<string, HTMLElement>>>();

function fragment(check: string) {
  let found = fragments.get(check);
  if (!found) {
    found = fetch(`${base}${encodeURIComponent(check)}/`)
      .then((response) => {
        if (!response.ok) throw new Error(response.statusText);
        return response.text();
      })
      .then((text) => {
        const body = document.createElement("tbody");
        body.innerHTML = text.replace(/<!doctype[^>]*>/i, "");
        return new Map(
          [...body.children].map((row) => [
            (row as HTMLElement).dataset.variant!,
            row as HTMLElement,
          ]),
        );
      });
    found.catch(() => fragments.delete(check));
    fragments.set(check, found);
  }
  return found;
}

/** A line in the place of the evidence, while it loads or if it failed. */
function notice(row: HTMLElement, text: string) {
  const line = document.createElement("tr");
  line.className = "evidence bg-soft";
  line.dataset.notice = "";
  line.innerHTML = `<td colspan="${row.children.length}" class="pt-3 pb-4"><div class="sticky left-0 max-w-[100vw] px-4 sm:max-w-[calc(100vw-3rem)] sm:px-3"><p class="text-xs text-faint"></p></div></td>`;
  line.querySelector("p")!.textContent = text;
  row.after(line);
  return line;
}

const checkOf = (row: HTMLElement) =>
  row.closest<HTMLElement>("tbody")!.dataset.check!;
const placed = (row: HTMLElement) =>
  row.nextElementSibling?.matches(".evidence:not([data-notice])") ?? false;

const waiting = new WeakSet<HTMLElement>();
async function reveal(row: HTMLElement) {
  if (placed(row) || waiting.has(row)) return;
  waiting.add(row);
  const slow = setTimeout(() => notice(row, "Loading\u2026"), 150);
  let evidence: HTMLElement | undefined;
  try {
    evidence = (await fragment(checkOf(row))).get(row.dataset.variant!);
  } catch {}
  clearTimeout(slow);
  row.nextElementSibling?.matches("[data-notice]") &&
    row.nextElementSibling.remove();
  waiting.delete(row);
  if (evidence) row.after(evidence);
  else
    notice(row, "The evidence did not load. Close the row and open it again.");
}

function open(row: HTMLElement) {
  const on = row.toggleAttribute("data-open");
  row.querySelector("button")?.setAttribute("aria-expanded", String(on));
  if (on) reveal(row);
}

const variantOf = (event: Event) =>
  (event.target as HTMLElement).closest<HTMLElement>("tr.variant");
for (const type of ["pointerover", "focusin"])
  root.addEventListener(type, (event) => {
    const row = variantOf(event);
    if (row) fragment(checkOf(row)).catch(() => {});
  });

const summaryTable = root.querySelector<HTMLTableElement>(".summary")!;
const sortHeaders = all<HTMLTableCellElement>(
  "[data-summary-sort]",
  summaryTable,
);
const scorecards = Array.from(summaryTable.tBodies, (body) => ({
  body,
  values: JSON.parse(body.dataset.summaryValues!) as Record<string, number>,
}));

function updateSummary(
  scores: Map<string, { check: string; tone: Tone }[]>,
  total: number,
) {
  summaryTable.hidden = scores.size === 0;
  const maxima: Record<string, number> = { tested: total };
  for (const card of scorecards) {
    const { body } = card;
    const visible = scores.get(body.dataset.harness!);
    if (!visible) continue;
    const { count, problems } = summarize(visible);
    card.values = { ...count, problems: problems.size };
    for (const cell of all("[data-count]", body)) {
      const kind = cell.dataset.count!;
      const n = card.values[kind]!;
      maxima[kind] = Math.max(maxima[kind] ?? 1, n);
      cell.style.setProperty("--count", String(n));
      cell.querySelector("span")!.textContent =
        !n && kind === "problems" ? "none" : String(n);
      cell.toggleAttribute("data-zero", !n);
    }
    const row = body.rows[0]!;
    row.toggleAttribute("data-summary", problems.size > 0);
    const button = row.querySelector("button");
    if (button) {
      button.classList.toggle("invisible", !problems.size);
      if (!problems.size) {
        row.removeAttribute("data-open");
        button.ariaExpanded = "false";
      }
    }
    for (const group of all("[data-kind-count]", body)) {
      const tone = group.dataset.kindCount as "fail" | "gap";
      group.hidden = !count[tone];
      for (const link of all("[data-problem]", group)) {
        const n = problems.get(link.dataset.problem!)?.[tone] ?? 0;
        link.closest("li")!.hidden = !n;
        link.querySelector("[data-variants]")!.textContent =
          `${n} ${n === 1 ? "variant" : "variants"}`;
      }
    }
  }
  for (const [kind, n] of Object.entries(maxima))
    summaryTable.style.setProperty(`--most-${kind}`, String(n));
  const active = sortHeaders.find((h) => h.hasAttribute("aria-sort"))!;
  sortSummary(active, active.ariaSort === "ascending");
}

function sortSummary(
  header: HTMLTableCellElement,
  ascending = header.ariaSort === "descending",
) {
  const key = header.dataset.summarySort!;
  for (const cell of sortHeaders) {
    const active = cell === header;
    cell.ariaSort = active ? (ascending ? "ascending" : "descending") : null;
    const button = cell.querySelector("button")!;
    button.toggleAttribute("data-active", active);
    button.toggleAttribute("data-reversed", active && ascending);
  }
  const sorted = scorecards.toSorted(
    (a, b) =>
      (ascending ? 1 : -1) * (a.values[key]! - b.values[key]!) ||
      a.body.dataset.harness!.localeCompare(b.body.dataset.harness!),
  );
  summaryTable.append(...sorted.map(({ body }) => body));
}

root.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const sortHeader = target
    .closest("button")
    ?.closest<HTMLTableCellElement>("[data-summary-sort]");
  if (sortHeader) {
    sortSummary(sortHeader);
    return;
  }
  // A row of the summary opens to the agent's problems.
  const summary = target.closest<HTMLElement>("tr[data-summary]");
  if (summary && !target.closest("a")) {
    const on = summary.toggleAttribute("data-open");
    summary.querySelector("button")!.ariaExpanded = String(on);
    return;
  }
  const row = target.closest<HTMLElement>("tr.variant");
  // A drag that selects a cell's text keeps the row as it is.
  if (row && !target.closest("a") && !getSelection()?.toString()) open(row);
});
const toolbar = document.querySelector<HTMLElement>("[data-suite-filters]")!;
// Sticky checkboxes sit above the document's scroll-padding. Focus them
// without scrolling; the native click still toggles the checkbox.
toolbar.addEventListener("pointerdown", (event) => {
  const input = (event.target as Element).closest("label")?.control;
  if (input && event.button === 0) {
    event.preventDefault();
    input.focus({ preventScroll: true });
  }
});
toolbar.addEventListener("change", () => {
  // If the row at the reading edge survives, keep its place. For a removed
  // row or a point between tables, leave the reflow to the browser.
  const x = root.getBoundingClientRect().left + 24;
  let y = chrome() + 2;
  const head = document.elementFromPoint(x, y)?.closest(".results .head");
  if (head) y = head.getBoundingClientRect().bottom + 2;
  const row = document.elementFromPoint(x, y)?.closest(".results .body tr");
  const before = row?.getBoundingClientRect().top;
  filter();
  const after = row?.getBoundingClientRect();
  if (before !== undefined && after?.height)
    scrollBy({ top: after.top - before, behavior: "instant" });
});
// The header of each table follows its body's sideways scroll.
root.addEventListener(
  "scroll",
  (event) => {
    const body = event.target as HTMLElement;
    if (body.classList?.contains("body"))
      body.parentElement!.querySelector<HTMLElement>(".head")!.scrollLeft =
        body.scrollLeft;
  },
  true,
);
addEventListener("scroll", track, { passive: true });
addEventListener("resize", track);
new MutationObserver(filter).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-hide"],
});
filter();
