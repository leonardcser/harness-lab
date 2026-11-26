<script lang="ts">
  // The head of the first page of a study: the study, its question, what it
  // does and facts about its data.
  import type { Snippet } from "svelte";
  import Mark from "./Mark.svelte";
  import { studyOf, type StudyId } from "../lib/route";

  let {
    study,
    children,
    facts,
  }: {
    study: StudyId;
    /** What the study does. */
    children: Snippet;
    /** Facts about the data, such as its date. */
    facts: Snippet;
  } = $props();

  const { title, question } = $derived(studyOf(study));
</script>

<div class="mb-12 max-w-3xl">
  <!-- On narrow screens the bar of the study's pages names it already. -->
  <p
    class="flex items-center gap-2 text-sm font-medium text-muted max-md:hidden"
  >
    <Mark of={study} />{title}
  </p>
  <h1 class="text-3xl font-semibold tracking-tight md:mt-3">{question}</h1>
  <p class="mt-4 leading-relaxed text-muted">{@render children()}</p>
  <p
    class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-faint *:whitespace-nowrap"
  >
    {@render facts()}
  </p>
</div>
