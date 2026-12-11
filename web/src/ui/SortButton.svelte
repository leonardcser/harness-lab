<script lang="ts">
  let {
    label,
    active,
    reversed,
    title,
    onclick,
  }: {
    label: string;
    active: boolean;
    reversed: boolean;
    title?: string;
    onclick?: () => void;
  } = $props();
</script>

<button
  type="button"
  class="group/sort whitespace-nowrap text-muted transition-colors hover:text-fg data-[active]:font-medium data-[active]:text-fg"
  data-active={active ? "" : undefined}
  data-reversed={reversed ? "" : undefined}
  {title}
  {onclick}
>
  {label}<span
    aria-hidden="true"
    class="invisible ml-0.5 inline-block w-2 group-data-[active]/sort:visible after:content-['↓'] group-data-[reversed]/sort:after:content-['↑']"
  ></span>
</button>
