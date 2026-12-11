// The pages for search engines: the home page and every page of each study.
import { HARNESSES_PATH, href, STUDIES } from "../lib/route";
import { SITE } from "../lib/site";

export function GET() {
  const pages = STUDIES.flatMap((s) => s.pages.map(([p]) => href(s.id, p)));
  const urls = [href(null), HARNESSES_PATH, ...pages].map(
    (path) => `  <url><loc>${new URL(path, SITE).href}</loc></url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
