import svelte from "@astrojs/svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { SITE } from "./src/lib/site.ts";

// A static site: every page is HTML at build time, and only the parts marked
// with a client directive load JavaScript.
const { origin, pathname } = new URL(SITE);

export default defineConfig({
  site: origin,
  base: pathname,
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [svelte()],
  vite: { plugins: [tailwindcss()] },
});
