import { no, some, yes, type Review } from "../features";

export default {
  version: "0.0.1797091246-g5200af",
  month: "2026-12",
  source:
    "https://www.npmjs.com/package/@sourcegraph/amp/v/0.0.1797091246-g5200af",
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
    windows: yes(
      "Installer",
      "install.ps1 downloads a Windows x64 amp.exe, and npm publishes the same build. The CLI docs say Windows through WSL.",
    ),
    models: yes(
      "Multiple providers",
      "Amp serves the models, or routes them through your own API keys, subscriptions or gateways.",
    ),
    localModels: no(
      "Amp sends model requests from its own servers, so a model must be reachable from the internet. The bundled CLI only lists Ollama Cloud.",
    ),
    whileItWorks: yes(
      "Both",
      "Enter steers after the current step. Queueing is a command, or the default if you set it.",
    ),
    sideQuestion: some(
      "Example plugin",
      "The plugin docs show a BTW plugin that asks a side question in a separate thread. You copy it into .amp/plugins/.",
    ),
    planMode: no("The bundled CLI has no plan tool, command or setting."),
    goals: some(
      "Example plugin",
      "The plugin docs show a /goal plugin that keeps the agent working until a goal is met. You copy it into .amp/plugins/.",
    ),
    subagents: yes(
      "Task",
      "Subagents search code, research and review in their own context.",
    ),
    webSearch: yes("Yes", "The web_search tool."),
    webFetch: yes("Yes", "The read_web_page tool."),
    languageServers: some(
      "Via IDE",
      "The get_diagnostics tool asks the connected editor for diagnostics.",
    ),
    backgroundShells: yes(
      "Yes",
      "The async_shell_command, shell_command_status and shell_command_kill tools start, poll and stop commands.",
    ),
    asksFirst: no(
      "Amp runs tools without asking by default. A plugin can add a permission policy.",
    ),
    plugins: yes("TypeScript", "Plugins add tools, commands and skills."),
    hotReload: yes(
      "Reload command",
      "Reload Configuration applies plugin changes in the running thread without a restart.",
    ),
    pluginUi: some(
      "Prompts",
      "Plugins can show notices, confirmations and inputs.",
    ),
    hooks: yes(
      "Plugins",
      "Plugins handle tool call, tool result and agent lifecycle events.",
    ),
    sdk: yes("TypeScript, Python"),
    editors: yes("VS Code, Zed, Neovim", "Also Cursor and Windsurf."),
    desktopOrWeb: yes(
      "Both",
      "A web app, and desktop apps for macOS, Windows and Linux.",
    ),
    vimMode: yes("Prompt", "In the prompt editor."),
    notifications: yes(
      "Sounds",
      "Plays a sound when a turn ends or Amp needs input.",
    ),
  },
} satisfies Review;
