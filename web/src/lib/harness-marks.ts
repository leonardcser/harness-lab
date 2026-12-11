import marks from "../data/harness-marks.json";

const byId: Record<string, string> = marks;
export const markOf = (id: string): string | undefined => byId[id];

/** IDs inside a mark take the harness ID as a prefix. */
export const sprite = (): string =>
  Object.entries(marks)
    .map(([id, mark]) => {
      const [, viewBox, body] = mark.match(
        /^<svg[^>]*viewBox="([^"]*)"[^>]*>([\s\S]*)<\/svg>$/,
      )!;
      return `<symbol id="logo-${id}" viewBox="${viewBox}">${body!.replace(/(id="|url\(#)/g, `$1${id}-`)}</symbol>`;
    })
    .join("");
