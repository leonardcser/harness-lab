<script lang="ts">
  // The evidence of a check: a row under each of its variants, which opens
  // under the variant when the reader opens it. One line per agent, in the
  // order of the columns: its outcomes, worst first, each with where it
  // happened, and why for all but a pass. The page fetches these rows from
  // pages/suite/evidence/ when the first of them opens.
  import Logo from "../ui/Logo.svelte";
  import Prose from "./Prose.svelte";
  import {
    AGENTS,
    BOX,
    PROBLEMS,
    RESULT_TONE,
    SEVERITY,
    cellAt,
    outcomesOf,
    type Check,
  } from "./suite";

  let { check }: { check: Check } = $props();
</script>

{#each check.variants as variant (variant)}
  <tr class="evidence bg-soft" data-variant={variant}>
    <td colspan={AGENTS.length + 1} class="pt-3 pb-4">
      <!-- The evidence stays in view while the table scrolls sideways. -->
      <div
        class="sticky left-0 max-w-[100vw] px-4 sm:max-w-[calc(100vw-3rem)] sm:px-3"
      >
        <p class="max-w-2xl leading-relaxed text-muted">
          <Prose text={check.description} />
        </p>
        <ul class="mt-3 flex flex-col">
          {#each AGENTS as agent (agent)}
            {@const cell = cellAt(check, variant, agent)}
            {@const outcomes = outcomesOf(cell.rows).sort(
              (a, b) => SEVERITY.indexOf(a.result) - SEVERITY.indexOf(b.result),
            )}
            <li
              data-harness={agent}
              class="grid gap-x-4 gap-y-1 border-t border-line py-2 first:border-t-0 sm:grid-cols-[9rem_1fr]"
            >
              <div class="pt-0.5">
                <Logo id={agent} size={12} repository />
              </div>
              <ul class="flex min-w-0 flex-col gap-1.5">
                {#each outcomes as outcome, n (n)}
                  <li class="min-w-0 text-xs leading-relaxed">
                    <span
                      class={[
                        "mr-1.5 inline-block px-1.5",
                        BOX[RESULT_TONE[outcome.result]],
                      ]}
                    >
                      {outcome.summary}
                    </span><span class="text-faint">
                      {outcome.places.length === cell.rows.length
                        ? cell.rows.length > 1
                          ? "every case"
                          : outcome.places[0]
                        : outcome.places.length > 6
                          ? `${outcome.places.length} of ${cell.rows.length} cases`
                          : outcome.places.join("; ")}
                    </span>
                    {#if outcome.detail && PROBLEMS.includes(outcome.result)}<p
                        class="mt-0.5 break-words text-muted"
                      >
                        {#if outcome.example}<span class="text-faint">
                            {outcome.example}:
                          </span>{/if}
                        {outcome.detail}
                      </p>{:else if outcome.detail}<span
                        class="break-words text-faint"
                      >
                        · {outcome.example
                          ? `${outcome.example}: `
                          : ""}{outcome.detail}
                      </span>{/if}
                  </li>
                {:else}
                  <li class="text-xs text-faint">not measured</li>
                {/each}
              </ul>
            </li>
          {/each}
        </ul>
      </div>
    </td>
  </tr>
{/each}
