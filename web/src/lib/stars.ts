import snapshot from "../data/github-stars.json";
import { harnessOf } from "./harnesses";

const counts: Record<string, number> = snapshot.counts;
export const starsDate = snapshot.date;

export function starsOf(id: string): number | undefined {
  const repo = harnessOf(id)?.repo;
  return repo ? counts[repo] : undefined;
}
