// Each page preloads the monospace font only if it shows monospace text, so
// that the font is ready before the first paint where it is needed, and not
// fetched where it is not.
import { defineMiddleware } from "astro:middleware";
import mono from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2?url";

const preload = new RegExp(`<link[^>]*href="${mono}"[^>]*>`);

export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.startsWith("text/html"))
    return response;
  const html = await response.text();
  return new Response(
    /\bfont-mono\b/.test(html) ? html : html.replace(preload, ""),
    response,
  );
});
