<div align="center">

<img src="generated/provider-assets/claude/base-144.svg" alt="AI Usage Limits" width="200" />

# AI Usage Limits - Stream Deck Plugin

**See exactly how much of your AI coding quota is left, right on your Stream Deck keys and dials.**

Track usage limits and reset times for **Claude**, **Codex**, **CodeRabbit**, **Antigravity**, **Gemini CLI**, **MiniMax**, **Ollama Cloud**, **OpenCode** and **OpenRouter** at a glance, without opening a terminal or a billing page.

<a href="https://marketplace.elgato.com/product/ai-usage-limits-b78ef6c4-0165-4bf2-8ba8-889f723e915f"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/badges/marketplace-light.svg"><img src="docs/badges/marketplace-dark.svg" alt="Get it on Marketplace" height="40"></picture></a>&nbsp;&nbsp;&nbsp;<a href="https://www.elgato.com/s/explore-stream-deck"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/badges/works-with-stream-deck-light.svg"><img src="docs/badges/works-with-stream-deck-dark.svg" alt="Works with Stream Deck" height="40"></picture></a>

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-macOS%2012%2B%20%7C%20Windows%2010%2B-black.svg)](#requirements)
[![Stream Deck](https://img.shields.io/badge/Stream%20Deck-7.1%2B-1c1c1e.svg)](#requirements)
[![Built with TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)

</div>

---

## Why you'll like it

- **One action per provider:** focused native actions for nine AI coding services, plus an optional CodexBar backend for advanced users.
- **Keys *and* dials:** every action works on standard keys and on Stream Deck+ dials.
- **Readable at a glance:** color-coded usage (green, amber, red) and reset countdowns like `3h 33m` or `4d 3h`.
- **Little setup:** Claude, Codex, CodeRabbit, Gemini CLI and Antigravity reuse the sign-in of their own CLIs. Only MiniMax, Ollama Cloud, OpenCode and OpenRouter need an API key.
- **Light on APIs:** usage is cached and refreshed every 15 minutes, and tiles that need the same data share one request.
- **Powered by a typed SDK:** all provider logic lives in the reusable [`@lenadweb/ai-limits`](https://github.com/lenadweb/ai-limits) library.

<div align="center">

<img src="generated/provider-assets/claude/key@2x.png" alt="Claude" width="120" />&nbsp;<img src="generated/provider-assets/codex/key@2x.png" alt="Codex" width="120" />&nbsp;<img src="generated/provider-assets/coderabbit/key@2x.png" alt="CodeRabbit" width="120" />&nbsp;<img src="generated/provider-assets/antigravity/key@2x.png" alt="Antigravity" width="120" />

<img src="generated/provider-assets/gemini-cli/key@2x.png" alt="Gemini CLI" width="120" />&nbsp;<img src="generated/provider-assets/minimax/key@2x.png" alt="MiniMax" width="120" />&nbsp;<img src="generated/provider-assets/ollama/key@2x.png" alt="Ollama Cloud" width="120" />&nbsp;<img src="generated/provider-assets/opencode/key@2x.png" alt="OpenCode" width="120" />&nbsp;<img src="generated/provider-assets/openrouter/key@2x.png" alt="OpenRouter" width="120" />

<img src="generated/provider-assets/claude/dial@2x.png" alt="Claude dial" width="220" />&nbsp;<img src="generated/provider-assets/coderabbit/dial@2x.png" alt="CodeRabbit dial" width="220" />&nbsp;<img src="generated/provider-assets/ollama/dial@2x.png" alt="Ollama Cloud dial" width="220" />&nbsp;<img src="generated/provider-assets/opencode/dial@2x.png" alt="OpenCode dial" width="220" />&nbsp;<img src="generated/provider-assets/openrouter/dial@2x.png" alt="OpenRouter dial" width="220" />

**[See the full gallery: keys & dials for every provider →](docs/showcase.md)**

</div>

---

## Install

### From the Elgato Marketplace (recommended)

**[Get *AI Usage Limits* on the Elgato Marketplace](https://marketplace.elgato.com/product/ai-usage-limits-b78ef6c4-0165-4bf2-8ba8-889f723e915f)**

Click **Download**, open the file, and Stream Deck installs the plugin. Marketplace installs update automatically.

### From GitHub Releases

Download **[`com.len.limits.streamDeckPlugin`](https://github.com/lenadweb/stream-deck-ai-limits/releases/latest/download/com.len.limits.streamDeckPlugin)** from the [latest release](https://github.com/lenadweb/stream-deck-ai-limits/releases/latest) and open it; Stream Deck installs the plugin. New versions appear here first, before Marketplace review, but you update by downloading the next release yourself.

### After installing

Find **AI Usage Limits** in the actions list, drag a provider onto a key or dial, and press it once to load your usage.

To build from source instead, see [Development](#development).

### Requirements

| Requirement | Version |
|---|---|
| **Stream Deck app** | 7.1 or newer |
| **Operating system** | macOS 12 (Monterey) or newer, or Windows 10 or newer |

---

## Supported providers

| Provider | What it shows | Setup |
|---|---|---|
| **Claude** | Session (5h), weekly, Sonnet weekly and model-scoped weekly limits | Automatic: sign in to Claude Code |
| **Codex** | Session or weekly limit, usage limit resets, credits balance | Automatic: sign in to the Codex CLI |
| **CodeRabbit** | Hourly review allowance per repository, reviews left, billing-period reviews and spend | Sign in with `coderabbit auth login`, then set **Repository path** |
| **Antigravity** | Shared quota pools: Gemini models and Claude/GPT models | Automatic: install the `agy` CLI and sign in |
| **Gemini CLI** | Quota per model, or the overall view | Automatic: sign in to Gemini CLI |
| **MiniMax** | Daily or weekly M-series usage | API key |
| **Ollama Cloud** | Session and weekly limits, or monthly included credits and purchased balance | API key from [ollama.com/settings/keys](https://ollama.com/settings/keys) |
| **OpenCode** | Go 5-hour, weekly and monthly allowance, Zen budgets and balance | Personal API key from [OpenCode Console](https://opencode.ai/console) |
| **OpenRouter** | Key spend limit, or spend by day, week, month or all time | API key from [openrouter.ai/keys](https://openrouter.ai/keys) |
| **CodexBar backend** *(optional, for advanced users)* | Any provider enabled in a local CodexBar server | Run `codexbar serve`, see [below](#codexbar-backend-optional-for-advanced-users) |

### Where credentials come from

The automatic providers read the files their own CLIs write, so there are no tokens to copy:

- **Claude:** macOS Keychain (`Claude Code-credentials`), falling back to `~/.claude/.credentials.json`; on Windows `%USERPROFILE%\.claude\.credentials.json`.
- **Codex:** `~/.codex/auth.json`.
- **Gemini CLI:** `~/.gemini/oauth_creds.json`.
- **Antigravity** and **CodeRabbit:** the plugin runs `agy` and `coderabbit`, which use their own sign-in.

API keys are entered in the action's settings and stored in that tile's settings.

### Provider notes

- **Claude:** besides the session and weekly windows, Anthropic reports weekly limits scoped to one model, such as Fable. Whatever your account returns appears in the metric picker, e.g. **Fable week (7d)**.
- **Codex:** OpenAI currently reports only a weekly window on Plus, Pro and Business plans ([issue #6](https://github.com/lenadweb/stream-deck-ai-limits/issues/6)). A tile set to **Session limit** shows `no data` until the 5-hour window returns.
- **CodeRabbit:** the hourly allowance is reported per repository, so set **Repository path** to a folder inside a git repository. **Auto** shows the hourly **Reviews** gauge with the time until it is fully restored, and **Remaining** as `X of Y`. **Period** and **Spend** are optional account-wide metrics.
- **Antigravity:** models in a group share one plan-level quota. Pick a pool, or **Overall** for the most used one.
- **Ollama Cloud:** **Auto** follows your plan: **Session** and **Week** on legacy plans, **Included** credits and **Balance** on credit plans. Ollama allows 10 balance requests per minute, so avoid pressing the key repeatedly.
- **OpenCode:** **Auto** uses the Go 5-hour window on Go plans. On a Zen workspace without Go it shows the most-used Console budget, then the prepaid balance.

---

## Customizing tiles

### Layout and metrics

Every action has a **Layout** setting:

- **Bars** (default): two metrics on one tile, each with its own picker.
- **Ring**: one large gauge with the value and reset countdown inside.

Place the same action several times to build a row, e.g. Claude Session, Claude Week, Codex Session and Codex Week side by side. Each tile keeps its own metric, and extra tiles cost no extra requests: tiles of one provider share a call, API-key providers share it per key, and CodeRabbit shares it per repository.

### Style

The **Style** tab of every action offers:

- **Quota display:** **Used quota** (default) or **Remaining quota**, e.g. **38% left** when 62% is used. Ring gauges fill clockwise in Used mode and empty clockwise in Remaining mode. Warning colors always follow consumption, so a tile with nothing left is red. Balances, spend and counts are shown as they are.
- **Size:** Compact, Default, Large or Extra Large.
- **Background:** the provider theme, a custom color, or transparent. Transparency depends on Stream Deck's compositing and may not show a custom background on every device or app version.
- **Show provider name:** hide it for a cleaner tile.

### Hold to open

A press always refreshes the tile. Optionally, a tile can also open something when held for about half a second. Set **Hold to open** to:

- **Application:** an app name (`Claude`, `Codex`) or a full path to an `.app` / `.exe`;
- **Web page:** e.g. your provider's usage or billing page;
- **Command:** a shell command run in a folder you choose, e.g. to start a CLI in your project: `osascript -e 'tell app "Terminal" to do script "cd ~/project && claude"'` on macOS or `start wt -d . claude` on Windows.

With **Nothing** selected (the default) a press refreshes immediately. With a target set, the refresh happens on release so a hold can be told apart from a tap. On Stream Deck+ dials, push-and-hold or a long touch opens the target.

> **Security note:** a **Command** target is saved in the tile's settings and travels with exported profiles. Before using someone else's profile, check what each tile's **Hold to open** runs.

### Refreshing

Usage refreshes in the background every 15 minutes. A key press, or a dial push, touch or rotation, refreshes immediately. Cached values appear instantly when you switch pages or profiles, and changing a tile's style redraws it without a new request.

---

## CodexBar backend (optional, for advanced users)

The **CodexBar backend** action reads the local [`codexbar serve`](https://github.com/steipete/CodexBar) JSON API. It is meant for providers without a native action here. Every native action works without it.

1. Install and configure CodexBar for the providers you use.
2. Start the local server with `codexbar serve` (default address `127.0.0.1:8080`).
3. Drag **CodexBar backend** onto a key or dial.
4. Its settings load the enabled providers. Choose a provider, account and one or two quota windows; use the refresh icon after changing your CodexBar configuration. A non-default port can be set in **Advanced**.

Besides quota windows, the action can show CodexBar's provider details, such as credits, pace, identity and data confidence. For OpenRouter this includes credits, API-key budget and spend, and the reported rate limit.

In **Advanced** you can start, check and stop `codexbar serve`, and opt in to **Start CodexBar automatically if it isn't running**. The port and auto-start are shared by all CodexBar tiles, so they use one server. The plugin connects only to `127.0.0.1` and never sends CodexBar data to a remote host. CodexBar is macOS-oriented.

---

## Troubleshooting

- **A provider shows no data or an auth error:** make sure its CLI is installed and signed in, or that the API key in the tile's settings is correct.
- **Antigravity is missing or unavailable:** run `agy --print /usage --print-timeout 20s --output-format json` to check installation and sign-in. The plugin finds `agy` on `PATH` or in `~/.local/bin` (`agy.exe` on Windows); set `AGY_BIN` in the Stream Deck process environment for a custom path.
- **CodeRabbit shows an error:** run `coderabbit usage --agent` in the repository folder to check installation and sign-in. The plugin finds `coderabbit` on `PATH`, in `~/.local/bin`, `/opt/homebrew/bin` or `/usr/local/bin`; set `CODERABBIT_CLI_PATH` for a custom path. `Set repository path` means the folder field is empty; `—` under **Reviews** means the folder is not in a git repository.
- **Ollama Cloud shows `Rate Limit`:** more than 10 balance requests were made in a minute; wait a minute and press again. A `503` means Ollama's balance reporting is temporarily down.
- **OpenCode shows `No subscription data`:** use a personal API key from OpenCode Console, not a model-provider key.

---

## How it works

<p align="center">
  <img src="docs/architecture.svg" alt="AI Usage Limits architecture: Stream Deck keys and dials render normalized usage data from the plugin, @lenadweb/ai-limits, and provider credentials or APIs" width="100%">
</p>

The plugin is a thin rendering layer: it asks [`@lenadweb/ai-limits`](https://github.com/lenadweb/ai-limits) for a normalized usage summary per provider, then draws the bars, rings and reset countdowns onto the key or dial.

---

## Development

Requires Node.js 24 or newer. The Elgato CLI (`@elgato/cli`) is installed as a dev dependency.

```bash
npm install
npm run build
npm run watch
```

| Script | What it does |
|---|---|
| `npm run build` | Bundles the TypeScript into `com.len.limits.sdPlugin/bin/plugin.js` with Rollup. |
| `npm run watch` | Rebuilds on save and restarts the plugin in Stream Deck. |
| `npm test` | Runs the test suite. |
| `npm run release` | Bumps the version, rebuilds, and packs a `.streamDeckPlugin` file. |

If nothing appears after `npm run watch`, make sure the Stream Deck app is running and is version 7.1 or newer.

<details>
<summary>Action UUIDs</summary>

| Action | UUID |
|---|---|
| Claude (Native) | `com.len.limits.progress` |
| Codex (Native) | `com.len.limits.codex.progress` |
| CodeRabbit (Native) | `com.len.limits.coderabbit` |
| Antigravity (Native) | `com.len.limits.antigravity` |
| Gemini CLI (Native) | `com.len.limits.gemini-cli` |
| MiniMax (Native) | `com.len.limits.minimax` |
| Ollama Cloud (Native) | `com.len.limits.ollama` |
| OpenCode (Native) | `com.len.limits.opencode` |
| OpenRouter (Native) | `com.len.limits.openrouter` |
| CodexBar backend | `com.len.limits.codexbar` |

</details>

---

## Support and contributing

- **Marketplace listing:** [AI Usage Limits on Elgato Marketplace](https://marketplace.elgato.com/product/ai-usage-limits-b78ef6c4-0165-4bf2-8ba8-889f723e915f)
- **Bugs and feature requests:** [GitHub issues](https://github.com/lenadweb/stream-deck-ai-limits/issues)
- **Contributing:** read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

---

## License

[MIT](LICENSE) (c) [lenadweb](https://github.com/lenadweb)
