<script lang="ts">
  // The tooltip of the feature tables, and the header that follows their
  // sideways scroll. The tables are static HTML: text with more to say has a
  // `data-tip`, and a table has a `data-matrix-head` over a
  // `data-matrix-body`. A tap focuses the text, and the mouse hovers it. The
  // tip stays on screen.
  import { onMount } from "svelte";

  let tip = $state<{ text: string; x: number; y: number } | null>(null);

  const hide = () => (tip = null);

  onMount(() => {
    const target = (event: Event) =>
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-tip]")
        : null;
    function show(el: HTMLElement) {
      const box = el.getBoundingClientRect();
      const x = Math.max(8, Math.min(box.left, innerWidth - 256 - 8));
      tip = { text: el.dataset.tip!, x, y: box.bottom + 6 };
    }
    const over = (e: PointerEvent) => {
      const el = target(e);
      if (el && e.pointerType === "mouse") show(el);
    };
    const out = (e: PointerEvent) => {
      if (target(e) && e.pointerType === "mouse") hide();
    };
    const focus = (e: FocusEvent) => {
      const el = target(e);
      if (el) show(el);
    };
    const blur = (e: FocusEvent) => target(e) && hide();
    const scroll = (e: Event) => {
      const body = e.target instanceof Element ? e.target : null;
      if (body?.hasAttribute("data-matrix-body"))
        body.parentElement!.querySelector<HTMLElement>(
          "[data-matrix-head]",
        )!.scrollLeft = body.scrollLeft;
      hide();
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", blur);
    document.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", blur);
      document.removeEventListener("scroll", scroll, true);
    };
  });
</script>

{#if tip}
  <div
    class="pointer-events-none fixed z-40 max-w-64 border border-line bg-bg px-2.5 py-2 text-xs leading-relaxed text-fg"
    style:left="{tip.x}px"
    style:top="{tip.y}px"
    role="tooltip"
  >
    {tip.text}
  </div>
{/if}
