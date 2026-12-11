<script lang="ts">
  import { Icon, type IconType } from "svelte-icons-pack";
  import {
    SiGo,
    SiJavascript,
    SiPython,
    SiRust,
    SiTypescript,
    SiZig,
  } from "svelte-icons-pack/si";
  import { TrOutlineLambda } from "svelte-icons-pack/tr";
  import type { ClassValue } from "svelte/elements";
  import { languageColors } from "../codebase/language-colors";
  import HarnessColumnHeading from "../ui/HarnessColumnHeading.svelte";
  import { unverified } from "./features";
  import {
    RANKED as harnesses,
    featureScore,
    type Cell,
    type Group,
  } from "./index";
  import { REVIEWS, type ReviewedHarnessId } from "./reviews";

  let {
    groups,
    marks = true,
  }: {
    groups: Group[];
    /** Show how fully each harness has a feature, not only the text. */
    marks?: boolean;
  } = $props();

  const LABELS = {
    yes: "Yes",
    some: "In part",
    no: "No",
  } as const;
  const LEVELS = Object.keys(LABELS) as (keyof typeof LABELS)[];
  const LANGUAGE_ICONS: Readonly<Record<string, IconType | undefined>> = {
    "Common Lisp": TrOutlineLambda,
    Go: SiGo,
    JavaScript: SiJavascript,
    Python: SiPython,
    Rust: SiRust,
    TypeScript: SiTypescript,
    Zig: SiZig,
  };
  // Text with more to say on hover or focus.
  const more = "cursor-help underline decoration-faint decoration-dotted";
  const head = "bg-bg pt-3 shadow-[inset_0_-1px_0_var(--color-line)]";
  const table = $derived([
    "w-full table-fixed text-[13px] whitespace-nowrap",
    marks
      ? "min-w-[calc(8rem+var(--visible-harnesses,7)*7.5rem)]"
      : "min-w-[calc(8rem+var(--visible-harnesses,7)*9.5rem)]",
  ]);
  const total = $derived(groups.reduce((n, g) => n + g.features.length, 0));
  const score = (harness: ReviewedHarnessId) => {
    const n = featureScore(harness, groups);
    return n === undefined
      ? undefined
      : `${Math.floor(n)}${n % 1 ? "½" : ""} of ${total}`;
  };
</script>

{#snippet mark(level: Exclude<Cell["level"], "unknown">)}
  <i
    aria-hidden="true"
    class={[
      "size-1.5 shrink-0",
      level === "yes" && "bg-bar",
      level === "some" && "border border-bar",
      level === "no" && "bg-line",
    ]}
  ></i>
{/snippet}

{#snippet hinted(text: string, detail: string | undefined, style: ClassValue)}
  {#if detail}
    <button
      type="button"
      class={[style, more, "max-w-full text-left"]}
      aria-label="{text}: {detail}"
      data-tip={detail}
    >
      {text}
    </button>
  {:else}
    <span class={style}>{text}</span>
  {/if}
{/snippet}

{#snippet columns()}
  <colgroup>
    <col class="w-32" />
    {#each harnesses as harness (harness)}<col data-harness={harness} />{/each}
  </colgroup>
{/snippet}

<!-- A separate sticky header follows the body as it scrolls sideways. -->
<div>
  <div data-matrix-head class="sticky top-(--chrome) z-20 overflow-hidden">
    <table class={table}>
      {@render columns()}
      <thead>
        <tr>
          <th
            class={[
              head,
              "sticky left-0 z-10 shadow-[inset_0_-1px_0_var(--color-line),inset_-1px_0_var(--color-line)]",
            ]}
          ></th>
          {#each harnesses as harness (harness)}
            {@const result = marks ? score(harness) : undefined}
            <th
              data-harness={harness}
              class={[head, "px-2.5 pb-2.5 text-left align-top font-normal"]}
            >
              <HarnessColumnHeading
                id={harness}
                version={REVIEWS[harness].version}
                versionUrl={REVIEWS[harness].source}
              />
              {#if marks}
                <div
                  class={[
                    "mt-0.5 text-xs tabular-nums",
                    result === undefined ? "text-faint" : "text-muted",
                  ]}
                >
                  {result ?? unverified.text}
                </div>
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
    </table>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users need to focus the scroll region.) -->
  <div
    data-matrix-body
    class="overflow-x-auto"
    role="region"
    aria-label={marks ? "Feature comparison" : "Harnesses at a glance"}
    tabindex="0"
  >
    <table class={table}>
      {@render columns()}
      {#each groups as group (group.label)}
        <tbody>
          {#if group.label}
            <!-- A full-width span would reserve space for filtered columns. -->
            <tr>
              <th
                scope="rowgroup"
                class="sticky left-0 bg-bg pt-6 pb-2 text-left text-xs font-normal text-faint"
              >
                {group.label}
              </th>
            </tr>
          {/if}
          {#each group.features as feature (feature.id)}
            <tr
              class="border-t border-line bg-bg transition-colors hover:bg-soft"
            >
              <th
                class="sticky left-0 z-10 bg-inherit py-2 pr-4 text-left font-normal shadow-[inset_-1px_0_var(--color-line)]"
              >
                {@render hinted(feature.label, feature.hint, "")}
              </th>
              {#each harnesses as harness (harness)}
                {@const cell = feature.cells[harness]}
                {@const language =
                  feature.id === "language"
                    ? (cell.text.split(",", 1)[0] ?? "")
                    : ""}
                {@const icon = LANGUAGE_ICONS[language]}
                {@const binary =
                  feature.id === "nativeBinary" || feature.id === "windows"}
                {@const label = binary
                  ? cell.level === "no"
                    ? "No"
                    : "Yes"
                  : cell.text}
                {@const detail =
                  cell.detail ?? (label !== cell.text ? cell.text : undefined)}
                <td
                  data-harness={harness}
                  data-tip={cell.level === "unknown" ? cell.text : undefined}
                  class="px-3 py-2"
                  class:unverified={cell.level === "unknown"}
                >
                  {#if cell.level === "unknown"}
                    <span class="sr-only forced-colors:not-sr-only">
                      {cell.text}
                    </span>
                  {:else}
                    <div class="flex items-center gap-2">
                      {#if marks}{@render mark(cell.level)}{/if}
                      {#if icon}
                        <span
                          aria-hidden="true"
                          class="shrink-0"
                          style:color={languageColors[language]}
                        >
                          <Icon src={icon} size={13} />
                        </span>
                      {/if}
                      {@render hinted(label, detail, [
                        "truncate",
                        cell.level === "no"
                          ? "text-faint"
                          : marks
                            ? "text-muted"
                            : "text-fg",
                      ])}
                    </div>
                  {/if}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>
  </div>
</div>
<p class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
  {#if marks}
    {#each LEVELS as level (level)}
      <span class="flex items-center gap-2">
        {@render mark(level)}{LABELS[level]}
      </span>
    {/each}
  {/if}
  <span class="flex items-center gap-2">
    <i aria-hidden="true" class="unverified h-3 w-5 border border-line"></i>
    {unverified.text}
  </span>
  <span class="ml-auto text-faint">
    {marks
      ? "Incomplete feature reviews are striped throughout. Partial support counts as half. "
      : ""}
    Hover or tap dotted text for more.
  </span>
</p>

<style>
  td.unverified {
    /* Keep the offscreen label inside the table's scroll area. */
    position: relative;
    cursor: help;
  }

  .unverified {
    background-image: repeating-linear-gradient(
      135deg,
      color-mix(in oklab, var(--faint) 25%, transparent) 0 1px,
      transparent 1px 6px
    );
  }
</style>
