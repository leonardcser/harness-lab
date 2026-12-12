import { expect, test } from "bun:test";
import { RUN, launchData, single, type Run } from "./data";

function sample(agent: string): Run {
  const group = { agent, rate: 0, turns: 0 };
  return {
    manifest: {
      ...RUN.manifest,
      config: { seed: 1, versions: { [agent]: "1" }, images: { agents: {} } },
    },
    summary: {
      planned: 3,
      groups: [
        {
          ...group,
          question: "startup",
          frontend: "tui",
          metrics: { input_ready_seconds: single(1), quit_seconds: single(2) },
        },
        {
          ...group,
          question: "start-memory",
          frontend: "headless",
          metrics: { first_request_seconds: single(3), pss_bytes: single(4) },
        },
        {
          ...group,
          question: "task",
          frontend: "headless",
          rate: 60,
          metrics: { first_request_seconds: single(5) },
        },
      ],
    },
  };
}

test("an incomplete quick probe never falls back to a coding task", () => {
  const full = sample("a");
  const quick = sample("b");
  const launch = launchData(full, quick);
  expect(launch.warm.size).toBe(0);
  expect([...launch.startup.keys()]).toEqual(["b"]);
  expect(launch.cold.get("b")?.metrics.pss_bytes?.median).toBe(4);
  expect(
    launchData(full, null).warm.get("a")?.metrics.first_request_seconds?.median,
  ).toBe(5);
});
