<script lang="ts">
  import Logo from "./Logo.svelte";

  let {
    id,
    version,
    versionUrl,
  }: {
    id: string;
    version: string;
    versionUrl?: string;
  } = $props();
</script>

<div class="text-xs font-normal">
  <Logo {id} size={14} repository />
  <div class="mt-0.5 truncate text-[11px] text-faint" title={version}>
    {#if versionUrl}
      <a href={versionUrl} class="hover:text-muted hover:underline">
        {version}
      </a>
    {:else}
      {version}
    {/if}
  </div>
</div>
