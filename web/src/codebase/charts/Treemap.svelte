<script lang="ts">
  // The code at the tip: the area of a cell is its lines, its color its
  // language. Each folder is a frame in a shade of its main language, stronger
  // the deeper it is, so the nesting shows. Folders of the first two levels
  // that fit carry their name in a strip at their top.
  import {
    hierarchy,
    treemap,
    treemapSquarify,
    type HierarchyRectangularNode,
  } from "d3-hierarchy";
  import Tip from "../../ui/Tip.svelte";
  import { isFolder, type TreeNode } from "../model";
  import { count } from "../../lib/format";
  import { ink } from "../colors";
  import { useFocus } from "../../lib/focus.svelte";

  let {
    tree,
    fold,
    color: paint,
    height = 320,
  }: {
    tree: TreeNode[];
    /** The legend label of a language. */
    fold: (lang: string) => string;
    /** The color of a legend label. */
    color: (label: string) => string;
    height?: number;
  } = $props();

  type Leaf = [string, number, string, number];
  interface Node {
    cell: HierarchyRectangularNode<TreeNode>;
    path: string;
    depth: number;
    folder: boolean;
    lines: number;
    /** The language with the most lines. */
    lang: string;
    files: number;
    /** A strip at the top holds the folder's name. */
    label: boolean;
  }
  const LABEL = 15;
  /** How much of its language's color a folder frame takes, by depth. */
  const SHADES = [0, 16, 30, 44, 56];
  // Squarify once at a representative width. Percentages let the same layout
  // fit each facet without rearranging the tiles when JavaScript starts.
  const LAYOUT_WIDTH = 520;
  const percent = (value: number) => `${(100 * value) / LAYOUT_WIDTH}%`;
  let width = $state(0);
  let hover = $state.raw<Node | null>(null);
  const focus = useFocus();
  const color = (lang: string) => paint(fold(lang));

  const strip = (d: HierarchyRectangularNode<TreeNode>) =>
    d.depth >= 1 && d.depth <= 2 && d.x1 - d.x0 > 48 && d.y1 - d.y0 > 3 * LABEL;

  const nodes = $derived.by(() => {
    const top = hierarchy<TreeNode>(["", tree], (d) =>
      isFolder(d) ? d[1] : undefined,
    )
      .sum((d) => (isFolder(d) ? 0 : d[1]))
      .sort((a, b) => b.value! - a.value!);
    const root = treemap<TreeNode>()
      .tile(treemapSquarify)
      .size([LAYOUT_WIDTH, height])
      .paddingInner((d) => (d.depth === 0 ? 3 : 1))
      .paddingOuter((d) => (d.depth === 0 ? 0 : 2))
      .paddingTop((d) => (d.depth === 0 ? 0 : strip(d) ? LABEL : 2))(top);
    const out = new Map<HierarchyRectangularNode<TreeNode>, Node>();
    // Children come after their parents, and leaves sum up into folders.
    for (const cell of root.descendants().slice(1)) {
      const parent = out.get(cell.parent!);
      const path = parent ? `${parent.path}/${cell.data[0]}` : cell.data[0];
      if (!cell.children) {
        const [, lines, lang, files] = cell.data as Leaf;
        out.set(cell, {
          cell,
          path,
          depth: cell.depth,
          folder: false,
          lines,
          lang,
          files,
          label: false,
        });
        continue;
      }
      const by = new Map<string, number>();
      let files = 0;
      for (const leaf of cell.leaves()) {
        const [, n, lang, f] = leaf.data as Leaf;
        by.set(lang, (by.get(lang) ?? 0) + n);
        files += f;
      }
      const lang = [...by].sort((a, b) => b[1] - a[1])[0]![0];
      out.set(cell, {
        cell,
        path,
        depth: cell.depth,
        folder: true,
        lines: cell.value!,
        lang,
        files,
        label: strip(cell),
      });
    }
    return [...out.values()];
  });

  const shade = (n: Node) =>
    n.folder
      ? `color-mix(in oklab, ${color(n.lang)} ${SHADES[Math.min(n.depth, SHADES.length - 1)]}%, var(--bg))`
      : color(n.lang);
  /** Whether `n` fades while another cell has the focus: it is not the cell
   * hovered, inside it, or one of the folders around it. A language in focus
   * fades the files of every other one. */
  const faded = (n: Node) =>
    hover
      ? n !== hover &&
        !n.path.startsWith(`${hover.path}/`) &&
        !hover.path.startsWith(`${n.path}/`)
      : !n.folder && focus.dims(fold(n.lang));
  /** A fill that fades into the page, which tints do not hide. */
  const fill = (n: Node) =>
    faded(n) ? `color-mix(in oklab, ${shade(n)} 30%, var(--bg))` : shade(n);
</script>

<div class="relative" style:height="{height}px" bind:clientWidth={width}>
  {#if tree.length}
    <svg
      width="100%"
      {height}
      role="img"
      aria-label="Code by folder"
      class="block"
      onpointerleave={() => (hover = null)}
    >
      {#each nodes as n (n.path)}
        {@const { x0, y0, x1, y1 } = n.cell}
        <rect
          x={percent(x0)}
          y={y0}
          width={percent(Math.max(0, x1 - x0))}
          height={Math.max(0, y1 - y0)}
          fill={fill(n)}
          role="presentation"
          pointer-events={n.folder ? "none" : undefined}
          onpointerenter={n.folder ? undefined : () => (hover = n)}
        />
        {#if n.label}
          <!-- Only the header is interactive; the folder frame shows through tile gaps. -->
          <rect
            x={percent(x0)}
            y={y0}
            width={percent(x1 - x0)}
            height={LABEL}
            fill="transparent"
            role="presentation"
            onpointerenter={() => (hover = n)}
          />
        {/if}
        {#if n.folder ? n.label : x1 - x0 > 56 && y1 - y0 > 18}
          <foreignObject
            x={percent(x0)}
            y={y0}
            width={percent(x1 - x0)}
            height={LABEL}
            opacity={faded(n) ? 0.35 : 1}
            class="pointer-events-none"
          >
            <div
              class={[
                "truncate px-1 text-[11px] leading-[15px]",
                n.depth === 1 && n.folder && "font-medium",
              ]}
              style:color={n.folder ? "var(--fg)" : ink(color(n.lang))}
            >
              {n.cell.data[0]}
            </div>
          </foreignObject>
        {/if}
      {/each}
      <!-- The fade shows the focus, but for a cell too small to see. -->
      {#if hover && Math.min(hover.cell.x1 - hover.cell.x0, hover.cell.y1 - hover.cell.y0) < 12}
        {@const { x0, y0, x1, y1 } = hover.cell}
        <rect
          x={percent(x0 + 0.75)}
          y={y0 + 0.75}
          width={percent(Math.max(0, x1 - x0 - 1.5))}
          height={Math.max(0, y1 - y0 - 1.5)}
          fill="none"
          stroke="var(--fg)"
          stroke-width="1.5"
          class="pointer-events-none"
        />
      {/if}
    </svg>
    {#if hover}
      {@const h = hover}
      <Tip x={h.cell.x1} y={h.cell.y0}>
        <div class="mb-1 max-w-64 break-all text-muted">{h.path}</div>
        <div class="flex items-center gap-1.5">
          <i class="size-2 shrink-0" style:background={color(h.lang)}></i>
          {h.files > 1 ? `Mostly ${h.lang}` : h.lang}
        </div>
        <div>
          {count(h.lines)} lines{h.files > 1
            ? ` in ${count(h.files)} files`
            : ""}
        </div>
      </Tip>
    {/if}
  {/if}
</div>
