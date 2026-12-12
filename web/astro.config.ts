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
  redirects: {
    "/codebase/size/": `${pathname}/codebase/#size`,
    "/codebase/structure/": `${pathname}/codebase/#languages`,
    "/codebase/history/": `${pathname}/codebase/#growth`,
    "/codebase/activity/": `${pathname}/codebase/#activity`,
  },
  build: { format: "directory" },
  integrations: [svelte()],
  vite: { plugins: [tailwindcss()] },
});
