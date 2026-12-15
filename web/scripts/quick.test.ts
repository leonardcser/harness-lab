import { expect, test } from "bun:test";
import { quickResults, validateQuick, validateSnapshot } from "./quick";

test("Quick publication requires fleet coverage and complete groups", async () => {
  const dir = new URL(
    "../../data/bench-quick/2026-12-13-quick-2/",
    import.meta.url,
  );
  const manifest = await Bun.file(new URL("manifest.json", dir)).json();
  const summary = await Bun.file(new URL("summary.json", dir)).json();
  validateSnapshot(manifest, summary);
  manifest.config.subset = true;
  expect(() => validateSnapshot(manifest, summary)).toThrow("fleet-wide");
  manifest.config.subset = false;
  const first = manifest.config.plan[0];
  const image = manifest.config.images.agents[first.agent];
  const install = image.install_command;
  image.install_command = "COPY local /usr/bin/local";
  expect(() => validateSnapshot(manifest, summary)).toThrow("image");
  image.install_command = install;
  const repeat = first.repeat;
  first.repeat = 10;
  expect(() => validateSnapshot(manifest, summary)).toThrow("sample");
  first.repeat = repeat;
  summary.groups[0].metrics.first_request_seconds.n = 9;
  expect(() => validateSnapshot(manifest, summary)).toThrow("group");
  summary.groups.shift();
  expect(() => validateSnapshot(manifest, summary)).toThrow(
    "Missing Quick group",
  );
});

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
