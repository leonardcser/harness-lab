/** Where the reader's choice of light or dark stays. */
export const THEME = "theme";

/** The background of each theme, as in src/app.css. */
export const BG = { light: "#fbfbfa", dark: "#161615" };

/** Shows the page in a theme: the class that CSS reads, and the color of the
 * browser's bar. It uses nothing outside itself, as the layout's inline script
 * carries a copy. */
export function paint(root: HTMLElement, dark: boolean, bg: typeof BG) {
  root.classList.toggle("dark", dark);
  for (const meta of root.querySelectorAll('meta[name="theme-color"]'))
    meta.setAttribute("content", dark ? bg.dark : bg.light);
}
