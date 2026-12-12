import { expect, test } from "bun:test";
import { releaseUrl } from "./harness-links";

test("benchmark and suite link the CLI package rather than the editor release", () => {
  const repo = "https://github.com/cline/cline";
  const cli = `${repo}/releases/tag/cli-v3.0.76`;
  expect(releaseUrl("cline", "3.0.76")).toBe(cli);
  expect(releaseUrl("cline", "3.0.76", repo, "v")).toBe(cli);
});

test("run-specific links keep the recorded repository, tag and commit", () => {
  const repo = "https://example.org/old/cli";
  expect(releaseUrl("codex", "1.0.0", repo, "cli-")).toBe(
    `${repo}/releases/tag/cli-1.0.0`,
  );
  expect(releaseUrl("codex", "1.0.0-abc12345", repo)).toBe(
    `${repo}/commit/abc12345`,
  );
});
