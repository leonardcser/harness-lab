import { expect, test } from "bun:test";
import { quickResults, validateQuick } from "./quick";

test("all installs use the same directory scope", () => {
  const config = {
    versions: { a: "1" },
    images: {
      agents: {
        a: {
          install_dirs: ["/root", "/usr", "/opt", "/etc", "/var/lib/dpkg"],
          install_bytes: 100,
        },
      },
    },
    plan: Array.from({ length: 10 }, (_, i) =>
      (["start-memory", "start-warm"] as const).map((question) => ({
        agent: "a",
        id: `${i}-${question}`,
        question,
      })),
    ).flat(),
  };
  validateQuick(config);
  config.images.agents.a.install_dirs.pop();
  expect(() => validateQuick(config)).toThrow("Invalid install measurement");
});

test("one failed repeat invalidates that measurement, not the harness", () => {
  const tui = { agent: "a", question: "startup" } as const;
  const cold = { agent: "a", question: "start-memory" } as const;
  const other = { agent: "b", question: "startup" } as const;
  const plan = [tui, tui, cold, other].map((c, i) => ({ ...c, id: String(i) }));
  const runs = plan.map(({ id }) => ({
    id,
    status: id === "1" ? "failed" : "ok",
  }));
  const result = quickResults(plan, runs, [tui, cold, other]);
  expect(result.groups).toEqual([cold, other]);
  expect(result.incomplete.startup).toEqual(["a"]);
  const warm = { agent: "a", question: "start-warm" } as const;
  const unprimed = quickResults(
    [
      { ...cold, id: "0" },
      { ...warm, id: "1" },
    ],
    [
      { id: "0", status: "failed" },
      { id: "1", status: "ok" },
    ],
    [warm],
  );
  expect(unprimed.groups).toEqual([]);
});
