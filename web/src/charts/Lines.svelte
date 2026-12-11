<script lang="ts" module>
  /** A point of a line. `lo` and `hi` bound a band around it, such as the
   * range of several runs. `raw` is the value before smoothing. */
  export interface Point {
    x: number;
    y: number | null;
    lo?: number;
    hi?: number;
    raw?: number | null;
  }
  /** A line for one harness. */
  export interface Series {
    id: string;
    points: Point[];
  }
</script>

<script lang="ts">
  // One line per harness. Wide charts label each line at its last value; the
  // others show a legend below. Hover or hold to read every line at one x;
  // hover a label to bring its line out.
  import { max, min } from "d3-array";
  import { scaleLinear } from "d3-scale";
  import Logo from "../ui/Logo.svelte";
  import Tip from "../ui/Tip.svelte";
  import { colorOf, nameOf } from "../lib/harnesses";
  import {
    fitTicks,
    labelWidth,
    spread,
    xScale,
    type XKind,
  } from "../lib/chart";
  import { DIM, useFocus } from "../lib/focus.svelte";
  import { month } from "../lib/format";
  import { scrub } from "../lib/scrub";

  let {
    series,
    yFormat,
    x: kind = "linear",
    xFormat = String,
    xLabel = "",
    tipFormat,
    xTicks,
    unit = 1,
    smoothed = false,
    latest = true,
    height = 240,
  }: {
    series: Series[];
    yFormat: (v: number) => string;
    /** How the x axis maps its numbers. A time axis has milliseconds since
     * the epoch. */
    x?: XKind;
    xFormat?: (v: number) => string;
    /** The name of the x axis, under it. */
    xLabel?: string;
    /** The x in the tooltip, if not as on the axis. */
    tipFormat?: (v: number) => string;
    /** Candidate x ticks, thinned to fit, or "points" for the x of the
     * points. Time axes pick their own, and a log axis takes the points. */
    xTicks?: number[] | "points";
    /** y ticks fall on round multiples of this, such as 2**20 for MiB. */
    unit?: number;
    /** The points hold a raw value under the smoothed one. */
    smoothed?: boolean;
    /** Label each line with its last value, which is false when the last x
     * has no special meaning, as in a distribution. */
    latest?: boolean;
    height?: number;
  } = $props();

  const TOP = 8;
  const LOGO = 11;
  const ICON_X = 13;
  const LABEL_X = ICON_X + LOGO + 4;
  const LABEL_GAP = 16;
  const END = 150;
  const SPAN = 1000;
  const bottom = $derived(xLabel ? 38 : 24);
  let plotWidth = $state(0);
  let hover = $state<number | null>(null);
  const focus = useFocus();

  const valid = (p: Point): p is Point & { y: number } =>
    p.y !== null && Number.isFinite(p.y);
  const drawn = $derived(series.filter((s) => s.points.some(valid)));
  const xs = $derived(
    [...new Set(drawn.flatMap((s) => s.points.map((p) => p.x)))].sort(
      (a, b) => a - b,
    ),
  );
  const y = $derived(
    scaleLinear()
      .domain([
        Math.min(
          0,
          (min(drawn, (s) =>
            min(s.points.filter(valid), (p) => Math.min(p.y, p.lo ?? p.y)),
          ) ?? 0) / unit,
        ),
        (max(drawn, (s) =>
          max(s.points.filter(valid), (p) => Math.max(p.y, p.hi ?? p.y)),
        ) || unit) / unit,
      ])
      .nice(5)
      .range([height - bottom, TOP]),
  );
  /** The pixel height of a value. */
  const at = (v: number) => y(v / unit);
  const yTicks = $derived(y.ticks(5));
  const left = $derived(
    (max(yTicks, (t) => labelWidth(yFormat(t * unit))) ?? 0) + 8,
  );
  const domain = $derived<[number, number]>([
    xs[0] ?? 0,
    Math.max(xs.at(-1) ?? 1, (xs[0] ?? 0) + 1),
  ]);
  const x = $derived(xScale(kind, domain, [0, SPAN]));
  const percent = (v: number) => `${(100 * x(v)) / SPAN}%`;

  // Fit ticks to the smallest plot in each CSS container breakpoint.
  const ticks = (room: number) => {
    const scale = xScale(kind, domain, [0, room]);
    const format =
      kind === "time" ? (v: number) => month(new Date(v)) : xFormat;
    const candidates =
      xTicks === "points" || (kind === "log" && !xTicks)
        ? xs
        : (xTicks ?? scale.ticks(Math.max(2, Math.floor(room / 70))));
    const fitted = fitTicks(
      candidates.filter((v) => v >= domain[0] && v <= domain[1]),
      scale,
      format,
      room,
    );
    // A short date range may contain no month start.
    return fitted.length || !xs.length
      ? fitted
      : fitTicks([xs[0]!], scale, format, room);
  };

  const path = (points: Point[]) => {
    let d = "";
    let open = false;
    for (const p of points) {
      if (!valid(p)) {
        open = false;
        continue;
      }
      d += `${open ? "L" : "M"}${x(p.x).toFixed(1)},${at(p.y).toFixed(1)}`;
      open = true;
    }
    return d;
  };
  /** The band between `lo` and `hi`, over the points that have both. */
  const band = (points: Point[]) => {
    const ranged = points.filter(
      (p) => valid(p) && p.lo !== undefined && p.hi !== undefined,
    );
    if (ranged.length < 2) return "";
    const top = ranged.map(
      (p) => `${x(p.x).toFixed(1)},${at(p.hi!).toFixed(1)}`,
    );
    const low = ranged
      .toReversed()
      .map((p) => `${x(p.x).toFixed(1)},${at(p.lo!).toFixed(1)}`);
    return `M${top.join("L")}L${low.join("L")}Z`;
  };
  const ends = $derived(drawn.map((s) => s.points.findLast(valid)!));
  const labelY = $derived(
    spread(
      ends.map((p) => at(p.y!)),
      LABEL_GAP,
      TOP,
      height - bottom,
    ),
  );
  const rightLabels = $derived(latest && labelY.length > 0);
  const summary = $derived(
    latest
      ? drawn
          .map((s, i) => `${nameOf(s.id)} ${yFormat(ends[i]!.y!)}`)
          .join(", ")
      : undefined,
  );

  /** The x of the points nearest to pixel `px`. */
  const nearest = (px: number) =>
    xs.reduce((best, v) =>
      Math.abs(x(v) - px) < Math.abs(x(best) - px) ? v : best,
    );
  const readings = $derived.by(() => {
    if (hover === null) return [];
    const t = hover;
    return drawn
      .flatMap((s) => {
        if (t < s.points[0]!.x || t > s.points.at(-1)!.x) return [];
        const p = s.points.reduce((best, q) =>
          Math.abs(q.x - t) < Math.abs(best.x - t) ? q : best,
        );
        return valid(p) ? [{ id: s.id, p }] : [];
      })
      .sort((a, b) => b.p.y! - a.p.y!);
  });
  /** Few points each: mark every point. */
  const dots = $derived(drawn.every((s) => s.points.length <= 40));
  const heading = (v: number) =>
    tipFormat ? tipFormat(v) : xLabel ? `${xLabel} ${xFormat(v)}` : xFormat(v);
</script>

{#snippet swatch(id: string)}
  <i class="h-0.5 w-2.5 shrink-0" style:background={colorOf(id)}></i>
{/snippet}

{#snippet axisTicks(room: number, classes: string)}
  <g class={classes}>
    {#each ticks(room) as t (t.v)}
      <text
        x={percent(t.v)}
        y={height - bottom + 16}
        text-anchor={t.anchor}
        class="fill-muted text-[11px]"
      >
        {t.text}
      </text>
    {/each}
  </g>
{/snippet}

<div class="@container">
  <div class="relative" style:height="{height}px">
    {#if xs.length}
      <div
        class={[
          "absolute inset-y-0 right-2",
          rightLabels && "@min-[35rem]:right-(--ends)",
        ]}
        style:left={`${left}px`}
        style:--ends={`${END}px`}
        bind:clientWidth={plotWidth}
      >
        <svg
          width="100%"
          {height}
          role="img"
          aria-label={summary}
          class="block overflow-visible"
          {@attach scrub(
            (p) =>
              (hover =
                plotWidth > 0 && p.x >= -6 && p.x <= plotWidth + 6
                  ? nearest((p.x / plotWidth) * SPAN)
                  : null),
            () => (hover = null),
          )}
        >
          {#each yTicks as t (t)}
            <line
              x1="0"
              x2="100%"
              y1={y(t)}
              y2={y(t)}
              class={t === 0 ? "stroke-faint/50" : "stroke-line"}
            />
            <text
              x="-8"
              y={y(t)}
              dy="0.35em"
              text-anchor="end"
              class="fill-muted text-[11px]"
            >
              {yFormat(t * unit)}
            </text>
          {/each}
          {@render axisTicks(200, "@min-[28rem]:hidden")}
          {@render axisTicks(
            330,
            "hidden @min-[28rem]:block @min-[54rem]:hidden",
          )}
          {@render axisTicks(620, "hidden @min-[54rem]:block")}
          {#if xLabel}
            <text
              x="50%"
              y={height - 2}
              text-anchor="middle"
              class="fill-muted text-[11px]"
            >
              {xLabel}
            </text>
          {/if}
          {#if hover !== null}
            <line
              x1={percent(hover)}
              x2={percent(hover)}
              y1={TOP}
              y2={height - bottom}
              class="stroke-faint"
              stroke-dasharray="2 3"
            />
          {/if}
          {#each drawn as s (s.id)}
            {@const color = colorOf(s.id)}
            <g
              class="transition-opacity"
              style:opacity={focus.dims(s.id) ? DIM : 1}
            >
              <!-- Stretch only the paths; keep text and markers in pixel space. -->
              <svg
                width="100%"
                {height}
                viewBox={`0 0 ${SPAN} ${height}`}
                preserveAspectRatio="none"
                class="overflow-visible"
              >
                <path d={band(s.points)} fill={color} fill-opacity="0.08" />
                <path
                  d={path(s.points)}
                  fill="none"
                  stroke={color}
                  stroke-width="2"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  vector-effect="non-scaling-stroke"
                />
              </svg>
              {#if dots}
                {#each s.points.filter(valid) as p (p.x)}
                  <circle
                    cx={percent(p.x)}
                    cy={at(p.y)}
                    r="3"
                    fill={color}
                    class="stroke-bg"
                    stroke-width="1.5"
                  />
                {/each}
              {/if}
            </g>
          {/each}
          {#if rightLabels}
            <svg
              x="100%"
              width={END}
              {height}
              class="hidden overflow-visible @min-[35rem]:block"
            >
              {#each drawn as s, i (s.id)}
                {@const end = ends[i]!}
                <g
                  class="cursor-default transition-opacity"
                  style:opacity={focus.dims(s.id) ? DIM * 2 : 1}
                  {...focus.on(s.id)}
                >
                  <!-- The hover target: the whole label, gaps included. -->
                  <rect
                    x={ICON_X}
                    y={labelY[i]! - LABEL_GAP / 2}
                    width={END - ICON_X}
                    height={LABEL_GAP}
                    fill="transparent"
                  />
                  {#if Math.abs(labelY[i]! - at(end.y!)) > 1}
                    <line
                      x1="6"
                      y1={at(end.y!)}
                      x2="11"
                      y2={labelY[i]}
                      stroke={colorOf(s.id)}
                      stroke-opacity="0.6"
                    />
                  {/if}
                  <foreignObject
                    x={ICON_X}
                    y={labelY[i]! - LOGO / 2}
                    width={LOGO}
                    height={LOGO}
                  >
                    <div class="flex size-full leading-none">
                      <Logo id={s.id} name={false} size={LOGO} />
                    </div>
                  </foreignObject>
                  <text
                    x={LABEL_X}
                    y={labelY[i]}
                    dy="0.35em"
                    class="text-[11px]"
                  >
                    <tspan class="fill-fg">{nameOf(s.id)}</tspan>
                    <tspan class="fill-muted">{yFormat(end.y!)}</tspan>
                  </text>
                </g>
              {/each}
            </svg>
          {/if}
          {#each readings as r (r.id)}
            <circle
              cx={percent(r.p.x)}
              cy={at(r.p.y!)}
              r="4"
              fill={colorOf(r.id)}
              class="stroke-bg"
              stroke-width="2"
            />
          {/each}
        </svg>
      </div>
      {#if hover !== null && readings.length}
        <Tip x={left + (x(hover) / SPAN) * plotWidth} y={TOP}>
          <div
            class={[
              "mb-1 grid gap-x-4 text-muted",
              smoothed ? "grid-cols-[1fr_auto_auto]" : "grid-cols-[1fr_auto]",
            ]}
          >
            <span>{heading(hover)}</span>
            {#if smoothed}<span class="text-right">mean</span><span
                class="text-right"
              >
                raw
              </span>{/if}
          </div>
          {#each readings as r (r.id)}
            <div
              class={[
                "grid items-center gap-x-4",
                smoothed ? "grid-cols-[1fr_auto_auto]" : "grid-cols-[1fr_auto]",
              ]}
            >
              <span class="flex items-center gap-1.5">
                {@render swatch(r.id)}{nameOf(r.id)}
              </span>
              <span class="text-right">{yFormat(r.p.y!)}</span>
              {#if smoothed}<span class="text-right text-muted">
                  {r.p.raw == null ? "" : yFormat(r.p.raw)}
                </span>{/if}
            </div>
          {/each}
        </Tip>
      {/if}
    {/if}
  </div>
  <ul
    class={[
      "mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(12rem,100%),1fr))] gap-x-6 gap-y-2 text-xs",
      rightLabels && "@min-[35rem]:hidden",
    ]}
  >
    {#each drawn as s, i (s.id)}
      <li
        class="flex cursor-default items-center gap-1.5 whitespace-nowrap transition-opacity"
        style:opacity={focus.dims(s.id) ? DIM * 2 : 1}
        {...focus.on(s.id)}
      >
        {@render swatch(s.id)}
        <Logo id={s.id} size={12} />
        {#if latest}<span class="ml-auto text-muted">
            {yFormat(ends[i]!.y!)}
          </span>{/if}
      </li>
    {/each}
  </ul>
</div>
