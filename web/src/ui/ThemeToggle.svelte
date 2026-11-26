<script lang="ts">
  // Light or dark. The layout's inline script sets the class before the first
  // paint, and CSS picks the icon, so the button is right before it hydrates.
  import { Icon } from "svelte-icons-pack";
  import { IoMoon, IoSunny } from "svelte-icons-pack/io";
  import { BG, paint, THEME } from "../lib/theme";

  function toggle() {
    const root = document.documentElement;
    const dark = !root.classList.contains("dark");
    paint(root, dark, BG);
    localStorage.setItem(THEME, dark ? "dark" : "light");
  }
</script>

<button
  onclick={toggle}
  class="flex items-center p-2 text-muted transition-colors hover:text-fg"
  aria-label="Toggle theme"
>
  <span class="dark:hidden"><Icon src={IoSunny} size={16} /></span>
  <span class="hidden dark:inline"><Icon src={IoMoon} size={16} /></span>
</button>
