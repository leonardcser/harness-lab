<script lang="ts">
  // The languages of each harness's code at the tip, one bar each.
  import Stack from "../../charts/Stack.svelte";
  import Figure from "../../ui/Figure.svelte";
  import { useComparison } from "../comparison.svelte";
  import { count } from "../../lib/format";
  import { leadingLanguages, parts, type LanguageStats } from "../colors";
  import { fold, stackRow, type Amount } from "../model";

  let {
    rows,
  }: { rows: { id: string; stats: LanguageStats; tip: Amount[] }[] } = $props();
  const comparison = useComparison();
  const shown = $derived(rows.filter((r) => comparison.includes(r.id)));
  const langs = $derived(leadingLanguages(shown.map((r) => r.stats)));
</script>

<Figure ruled wide title="Languages">
  <Stack
    rows={shown.map((r) =>
      stackRow(
        r.id,
        fold(r.tip, (l) => langs.order.includes(l)),
      ),
    )}
    parts={parts(langs)}
    format={count}
    share
  />
</Figure>
