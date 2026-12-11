<script lang="ts">
  import Figure from "../../ui/Figure.svelte";
  import Logo from "../../ui/Logo.svelte";
  import { share } from "../../lib/format";
  import { colorOf } from "../../lib/harnesses";
  import { useComparison } from "../comparison.svelte";
  import type { Track } from "../model";
  import Trend from "./Trend.svelte";

  let { title, tracks }: { title: string; tracks: Track[] } = $props();
  const comparison = useComparison();
  const ranked = $derived(
    tracks
      .filter((t) => comparison.includes(t.id))
      .flatMap((t) => {
        const value = t.y.at(-1);
        return value == null ? [] : [{ id: t.id, value }];
      })
      .sort((a, b) => b.value - a.value),
  );
  const max = $derived(ranked[0]?.value || 1);
</script>

<Figure ruled {title}>
  {#if ranked.length}
    <ol class="space-y-3 text-xs">
      {#each ranked as { id, value } (id)}
        <li>
          <div class="flex items-center justify-between gap-3">
            <Logo {id} size={12} />
            <span class="text-muted tabular-nums">{share(value)}</span>
          </div>
          <div class="mt-1.5 h-1 bg-line" aria-hidden="true">
            <div
              class="h-full"
              style:width={`${(100 * value) / max}%`}
              style:background={colorOf(id)}
            ></div>
          </div>
        </li>
      {/each}
    </ol>
  {:else}
    <p class="text-xs text-muted">No current ratios for these harnesses.</p>
  {/if}
  <details class="mt-4 text-xs">
    <summary class="cursor-pointer text-muted hover:text-fg">
      Show history
    </summary>
    <div class="mt-3">
      <Trend title={`${title} over time`} {tracks} format="share" />
    </div>
  </details>
</Figure>
