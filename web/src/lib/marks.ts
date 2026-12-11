import type { SectionId } from "./route";

export const MARK_SIZE = 14;
export type MarkId = SectionId | "lab";

type Block = [x: number, y: number, width: number, height: number];
type Tone = "fg" | "accent" | "harnesses-accent" | "remove" | "added";
type MarkBlocks = Partial<Record<Tone, Block[]>>;

const suiteCenter: Block = [5.25, 5.25, 3.5, 3.5];
const suiteOffsets = [0.25, suiteCenter[0], 10.25];
const suiteSquares = suiteOffsets.flatMap((y) =>
  suiteOffsets.map((x): Block => [x, y, suiteCenter[2], suiteCenter[3]]),
);

const bracketWeight = 3;
const bracketArm = suiteCenter[0] - bracketWeight;
const farArm = suiteCenter[0] + suiteCenter[2];
const farEdge = MARK_SIZE - bracketWeight;

const marks: Record<MarkId, MarkBlocks> = {
  lab: {
    fg: [
      [0, 0, bracketWeight, MARK_SIZE],
      [bracketWeight, 0, bracketArm, bracketWeight],
      [bracketWeight, farEdge, bracketArm, bracketWeight],
      [farEdge, 0, bracketWeight, MARK_SIZE],
      [farArm, 0, bracketArm, bracketWeight],
      [farArm, farEdge, bracketArm, bracketWeight],
    ],
    accent: [suiteCenter],
  },
  suite: {
    fg: suiteSquares.filter(
      ([x, y]) => x !== suiteCenter[0] || y !== suiteCenter[1],
    ),
    remove: [suiteCenter],
  },
  harnesses: {
    fg: [
      [0, 0, 9, 3],
      [0, 3, 3, 6],
      [5, 11, 9, 3],
      [11, 5, 3, 6],
    ],
    "harnesses-accent": [[5, 5, 4, 4]],
  },
  bench: {
    fg: [
      [0, 1, 6, 3],
      [0, 6, 14, 3],
      [0, 11, 10, 3],
    ],
  },
  codebase: {
    fg: [
      [0, 0, 8, 8],
      [0, 10, 4, 4],
      [6, 10, 2, 4],
      [10, 0, 4, 6],
    ],
    added: [[10, 8, 4, 6]],
  },
};

export function markPaths(id: MarkId) {
  return Object.entries(marks[id]).map(([tone, blocks]) => ({
    tone,
    d: blocks.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join(""),
  }));
}
