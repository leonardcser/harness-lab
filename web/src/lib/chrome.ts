// The height of the header, which stays at the top of the page. The layout
// sets it as the CSS variable --chrome, so that sticky parts sit below it and
// links to a part of a page land below it.

/** The height of the header, in pixels. */
export const chrome = (): number =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--chrome"),
  );
