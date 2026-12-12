import { expect, test } from "bun:test";
import type { Group } from "./data";
import { single } from "./data";
import { installRows, peakMemoryRows } from "./splits";
import { stackValue } from "../lib/stack";

test("disk use separates first-launch growth, zero and missing measurements", () => {
  const ids = ["large", "tiny", "zero", "partial", "missing"];
  const installed = ids.map((id) => ({ id, stat: single(1000) }));
  const startup = new Map<string, Group>();
  for (const [agent, value] of Object.entries({
    large: 1200,
    tiny: 1,
    zero: 0,
    partial: 250,
  })) {
    startup.set(agent, {
      agent,
      frontend: "tui",
      question: "startup",
      rate: 0,
      turns: 0,
      metrics: {
        input_ready_seconds: { ...single(1), n: 10 },
        first_launch_bytes: {
          ...single(value),
          n: agent === "partial" ? 9 : 10,
        },
      },
    });
  }
  const disk = installRows(installed, startup);
  expect(disk.map((r) => stackValue(r))).toEqual([
    2200, 1001, 1000, 1000, 1000,
  ]);
  expect(disk.filter((r) => r.qualifier).map((r) => r.id)).toEqual([
    "partial",
    "missing",
  ]);
  expect(disk.every((r) => stackValue(r, "installed") === 1000)).toBe(true);
});

test("peak memory compares only complete runs of the same task", () => {
  const task = (agent: string, frontend: string, peak: number): Group => ({
    agent,
    frontend,
    question: "task",
    rate: 60,
    turns: 1,
    metrics: {
      cpu_seconds: { n: 3, median: 2, min: 1, max: 3 },
      peak_memory_bytes: { n: 3, median: peak, min: peak - 1, max: peak + 1 },
    },
  });
  const agents = ["paired", "speed", "turns", "partial", "missing"];
  const tui = new Map(agents.map((id) => [id, task(id, "tui", 10)]));
  const headless = new Map(agents.map((id) => [id, task(id, "headless", 20)]));
  tui.get("speed")!.rate = 120;
  tui.get("turns")!.turns = 2;
  headless.get("partial")!.metrics.peak_memory_bytes!.n = 2;
  delete tui.get("missing")!.metrics.peak_memory_bytes;

  expect(peakMemoryRows(tui, headless)).toEqual([
    {
      id: "paired",
      headless: { n: 3, median: 20, min: 19, max: 21 },
      tui: { n: 3, median: 10, min: 9, max: 11 },
    },
  ]);
});
