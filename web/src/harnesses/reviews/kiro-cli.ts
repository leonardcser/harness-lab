import { yes, type Review } from "../features";

export default {
  version: "3.10.2",
  month: "2026-12",
  source:
    "https://prod.download.cli.kiro.dev/stable/3.10.2/kirocli-x86_64-linux.tar.gz",
  cells: {
    license: yes(
      "Proprietary",
      "Kiro publishes its product documentation and issue tracker, not the V3 harness source.",
    ),
    models: yes(
      "Kiro catalog",
      "Use kiro-cli chat --list-models. Headless runs require a Kiro login or API key.",
    ),
    asksFirst: yes(
      "Tool permissions",
      "Permissions determine which commands can run without confirmation.",
    ),
    hooks: yes(
      "Agent hooks",
      "The V3 harness shares hooks with Kiro IDE and Web.",
    ),
    editors: yes("Kiro IDE, ACP", "kiro-cli acp connects to ACP clients."),
    desktopOrWeb: yes("Both", "Kiro IDE and Kiro Web."),
  },
} satisfies Review;
