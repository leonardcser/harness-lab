import { no, yes, type Review } from "../features";

export default {
  version: "0.0.1796990453-gb372fb",
  month: "2026-12",
  source: "https://ampcode.com/docs/markdown/customize/model-routing",
  cells: {
    language: yes(
      "JavaScript, Bun",
      "The Linux release bundles JavaScript and the Bun runtime. The source isn't public.",
    ),
    nativeBinary: no("Amp ships as an executable with Bun bundled."),
    license: yes(
      "Proprietary",
      "Amp publishes the CLI binary and docs, not the harness source.",
    ),
    windows: yes("Native CLI", "npm publishes a Windows x64 build."),
    models: yes(
      "Multiple providers",
      "Amp serves the models, or routes them through your own API keys, subscriptions or gateways.",
    ),
    localModels: no(
      "Amp sends model requests from its own servers, so a model must be reachable from the internet.",
    ),
  },
} satisfies Review;
