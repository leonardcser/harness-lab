<script lang="ts">
  // Text in which `code` stands in a code font.
  let { text }: { text: string } = $props();
</script>

{#each text.split("`") as part, n (n)}{#if n % 2}<code
      class="font-mono text-[0.92em]"
    >
      {part}
    </code>{:else}{part}{/if}{/each}
