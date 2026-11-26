<script lang="ts" generics="T">
  // A small choice between a few values, shown as text buttons.
  let {
    value,
    options,
    label,
    onchange,
  }: {
    value: T;
    options: [T, string][];
    label: string;
    onchange: (value: T) => void;
  } = $props();
</script>

<div
  class="flex items-center gap-3 text-sm"
  role="radiogroup"
  aria-label={label}
>
  {#each options as [v, text] (text)}
    <button
      role="radio"
      aria-checked={value === v}
      onclick={() => onchange(v)}
      class={[
        "transition-colors",
        value === v ? "font-medium text-fg" : "text-muted hover:text-fg",
      ]}
    >
      {text}
    </button>
  {/each}
</div>
