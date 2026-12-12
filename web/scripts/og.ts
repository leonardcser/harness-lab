// Draws the 1200x630 previews that social sites show for a link: public/og.png
// for the home page, and public/og/<study>.png for each study, with one of its
// results per agent, from the numbers of the home page.
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { mkdir } from "node:fs/promises";
import home from "../src/data/home.json";
import { compact, count, seconds } from "../src/lib/format";
import { markOf } from "../src/lib/harness-marks";
import { IDS, nameOf } from "../src/lib/harnesses";
import { MARK_SIZE, markPaths, type MarkId } from "../src/lib/marks";
import { slug, STUDIES, studyOf, type StudyId } from "../src/lib/route";

const out = new URL("../public/", import.meta.url).pathname;
const favicon = new URL("../public/favicon.svg", import.meta.url).pathname;
const fonts = new URL(
  "../node_modules/@fontsource/ibm-plex-sans/files/",
  import.meta.url,
).pathname;

// The light theme in src/app.css.
const C = {
  bg: "#fbfbfa",
  fg: "#1f1f1e",
  muted: "#63625d",
  faint: "#75746f",
  line: "#e9e8e4",
  accent: "#2170cc",
  "harnesses-accent": "#9a397b",
  added: "#1b9e8a",
  remove: "#b3261e",
  gap: "#976100",
};

type Node = { type: string; props: Record<string, unknown> };
const h = (
  type: string,
  style: Record<string, unknown>,
  ...children: (Node | string)[]
): Node => ({ type, props: { style, children } });

const image = (svg: string, size: number): Node => ({
  type: "img",
  props: {
    // Satori drops nested raster images inside SVGs, so flatten those marks first.
    src: svg.includes('href="data:image/png;')
      ? `data:image/png;base64,${new Resvg(svg, { fitTo: { mode: "width", value: size * 2 } }).render().asPng().toString("base64")}`
      : `data:image/svg+xml;base64,${btoa(svg)}`,
    width: size,
    height: size,
  },
});

/** A harness's mark in the light theme. */
const logo = (svg: string) =>
  svg
    .replaceAll('class="fill-fg"', `fill="${C.fg}"`)
    .replaceAll('class="fill-muted"', `fill="${C.muted}"`)
    .replaceAll('class="fill-bg"', `fill="${C.bg}"`)
    .replaceAll("currentColor", C.fg);

// Keep a one-pixel margin at favicon size.
const markSvg = (id: MarkId, style = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${MARK_SIZE + 2} ${MARK_SIZE + 2}" shape-rendering="geometricPrecision">
${style}${markPaths(id)
    .map(
      ({ tone, d }) =>
        `  <path class="${tone}" fill="${C[tone as keyof typeof C]}" d="${d}"/>`,
    )
    .join("\n")}
</svg>`;

await Bun.write(
  favicon,
  markSvg(
    "lab",
    "  <style>@media (prefers-color-scheme:dark){.fg{fill:#d9d8d3}.accent{fill:#5a9be8}}</style>\n",
  ) + "\n",
);

const page = (...children: Node[]) =>
  h(
    "div",
    {
      width: 1200,
      height: 630,
      boxSizing: "border-box",
      display: "flex",
      padding: "72px 96px",
      background: C.bg,
      color: C.fg,
      fontFamily: "IBM Plex Sans",
    },
    ...children,
  );

const brand = h(
  "div",
  { display: "flex", alignItems: "center", gap: 14 },
  image(markSvg("lab"), 32),
  h("div", { fontSize: 24, fontWeight: 600 }, "harness lab"),
);

const homeCard = page(
  h(
    "div",
    { display: "flex", flexDirection: "column", flex: 1 },
    brand,
    h(
      "div",
      {
        marginTop: 40,
        maxWidth: 820,
        fontSize: 88,
        fontWeight: 600,
        lineHeight: 1.02,
        letterSpacing: "-0.03em",
      },
      "Coding harnesses compared",
    ),
    h(
      "div",
      { marginTop: 24, fontSize: 28, lineHeight: 1.4, color: C.muted },
      "Resource use, test results and Git history.",
    ),
    h(
      "div",
      { marginTop: "auto", display: "flex", alignItems: "center", gap: 44 },
      ...IDS.slice(0, 10).map((id) => image(logo(markOf(id)!), 52)),
    ),
  ),
);

/** One result per agent: parts of a bar, each with its color, and the
 * label of the whole. */
type Bar = { id: string; parts: [number, string][]; label: string };
type Chart = { title: string; bars: Bar[] };

const agents = (study: StudyId) =>
  Object.entries(home[study].agents as Record<string, number[]>);
const CHARTS: Record<StudyId, Chart> = {
  bench: {
    title: "TUI startup, lower is better",
    bars: agents("bench")
      .filter(([, [startup]]) => startup != null)
      .map(([id, [startup]]) => ({
        id,
        parts: [[startup!, C.accent]] as [number, string][],
        label: seconds(startup!),
      }))
      .sort((a, b) => a.parts[0]![0] - b.parts[0]![0])
      .slice(0, 7),
  },
  suite: {
    title: "Fails in red and gaps in amber, lower is better",
    bars: agents("suite")
      .map(([id, [fails, gaps]]) => ({
        id,
        parts: [
          [fails!, C.remove],
          [gaps!, C.gap],
        ] as [number, string][],
        label: count(fails! + gaps!),
      }))
      .sort((a, b) => total(a) - total(b)),
  },
  codebase: {
    title: "Largest repositories by lines",
    bars: agents("codebase")
      .map(([id, [lines]]) => ({
        id,
        parts: [[lines!, C.added]] as [number, string][],
        label: compact(lines!),
      }))
      .sort((a, b) => total(b) - total(a))
      .slice(0, 7),
  },
};
function total(bar: Bar) {
  return bar.parts.reduce((sum, [n]) => sum + n, 0);
}

const chart = ({ title, bars }: Chart) => {
  const most = Math.max(...bars.map(total)) || 1;
  return h(
    "div",
    { display: "flex", flexDirection: "column", width: 470, gap: 14 },
    h("div", { fontSize: 20, color: C.muted, marginBottom: 6 }, title),
    ...bars.map((bar) =>
      h(
        "div",
        { display: "flex", alignItems: "center", gap: 14, height: 40 },
        image(logo(markOf(bar.id)!), 28),
        h("div", { width: 132, fontSize: 20, fontWeight: 600 }, nameOf(bar.id)),
        h(
          "div",
          { display: "flex", flex: 1, height: 12, background: C.line },
          ...bar.parts.map(([n, color]) =>
            h("div", { width: `${(n / most) * 100}%`, background: color }),
          ),
        ),
        h(
          "div",
          {
            width: 96,
            fontSize: 20,
            color: C.muted,
            display: "flex",
            justifyContent: "flex-end",
            whiteSpace: "nowrap",
          },
          bar.label,
        ),
      ),
    ),
  );
};

const studyCard = (id: StudyId) => {
  const { title, question } = studyOf(id);
  return page(
    h(
      "div",
      { display: "flex", flexDirection: "column", flex: 1, paddingRight: 56 },
      brand,
      h(
        "div",
        {
          marginTop: 64,
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontSize: 26,
          fontWeight: 600,
          color: C.muted,
        },
        image(markSvg(id), 26),
        title,
      ),
      h(
        "div",
        {
          marginTop: 16,
          fontSize: 64,
          fontWeight: 600,
          lineHeight: 1.08,
          letterSpacing: "-0.03em",
        },
        question,
      ),
      h(
        "div",
        { marginTop: "auto", fontSize: 22, color: C.faint },
        `${id === "codebase" ? "Data" : "Run"} of ${home[id].date}`,
      ),
    ),
    h("div", { display: "flex", alignItems: "center" }, chart(CHARTS[id])),
  );
};

const font = async (weight: 400 | 600) => ({
  name: "IBM Plex Sans",
  weight,
  style: "normal" as const,
  data: await Bun.file(
    `${fonts}ibm-plex-sans-latin-${weight}-normal.woff`,
  ).arrayBuffer(),
});
const fontData = [await font(400), await font(600)];

async function draw(card: Node, path: string) {
  const svg = await satori(card as never, {
    width: 1200,
    height: 630,
    fonts: fontData,
  });
  await Bun.write(out + path, new Resvg(svg).render().asPng());
}

await mkdir(`${out}og`, { recursive: true });
await draw(homeCard, "og.png");
for (const { id } of STUDIES) await draw(studyCard(id), `og/${slug(id)}.png`);
console.log(`og: home and ${STUDIES.length} studies`);
