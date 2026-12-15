<div align="center">

<img src="generated/provider-assets/claude/base-144.svg" alt="AI Usage Limits" width="200" />

# AI Usage Limits - Stream Deck Plugin

**See exactly how much of your AI coding quota is left, right on your Stream Deck keys and dials.**

Track usage limits and reset times for **Claude**, **Codex**, **CodeRabbit**, **Antigravity**, **Gemini CLI**, **MiniMax**, **Ollama Cloud**, **OpenCode**, **OpenRouter**, or any provider configured in **CodexBar** — at a glance, without opening a terminal or a billing page.

[![Download on Elgato Marketplace](https://img.shields.io/badge/Elgato%20Marketplace-Download-2c2c2e?style=for-the-badge&logo=elgato&logoColor=white)](https://marketplace.elgato.com/product/ai-usage-limits-b78ef6c4-0165-4bf2-8ba8-889f723e915f)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-macOS%2012%2B%20%7C%20Windows%2010%2B-black.svg)](#requirements)
[![Stream Deck](https://img.shields.io/badge/Stream%20Deck-6.9%2B-1c1c1e.svg)](https://www.elgato.com/stream-deck)
[![Built with TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)
[![Keys & Dials](https://img.shields.io/badge/supports-Keys%20%26%20Dials-d97757.svg)](#actions)

</div>

---

## Why you'll like it

- **Native providers plus CodexBar:** use focused native actions for Claude, Codex, CodeRabbit, Antigravity, Gemini CLI, MiniMax, Ollama Cloud, OpenCode and OpenRouter; the optional CodexBar backend covers its configured providers from one action.
- **Keys *and* dials:** every action renders on standard keys **and** on Stream Deck+ encoders with a full dial layout.
- **Live progress bars:** color-coded usage (green, amber, red) plus human-friendly reset countdowns like `3h 33m` or `4d 3h`.
- **Zero key juggling for most providers:** reuses the credentials your existing CLIs already created locally. Only MiniMax, Ollama Cloud, OpenCode and OpenRouter need a key pasted in.
- **Always fresh:** usage is polled and cached automatically, so the keys stay current without hammering provider APIs.
- **Powered by a typed SDK:** all the provider logic lives in the reusable [`@lenadweb/ai-limits`](https://github.com/lenadweb/ai-limits) library.

---

## Install

### From the Elgato Marketplace (recommended)

The easiest way, no build tools required:

**[Get *AI Usage Limits* on the Elgato Marketplace](https://marketplace.elgato.com/product/ai-usage-limits-b78ef6c4-0165-4bf2-8ba8-889f723e915f)**

Click **Download**, open the file, and Stream Deck installs the plugin automatically. Then find **AI Usage Limits** in the actions list and drag any provider onto a key or dial.

### From source (for development)

```bash
# 1. Install dependencies
npm install

# 2. Build the plugin
npm run build

# 3. Develop with live reload (auto-restarts the plugin in Stream Deck)
npm run watch
```

Then open the **Stream Deck** app, find **AI Usage Limits** in the actions list, and drag any provider onto a key or dial.

---

## Requirements

| Requirement | Version |
|---|---|
| **Stream Deck application** | 6.9 or newer |
| **Operating system** | macOS 12 (Monterey) or newer, or Windows 10 or newer |
| **Node.js** | 20 or newer |
| **Elgato CLI** (`@elgato/cli`) | installed as a dev dependency |

> The plugin runs on both **macOS** and **Windows**. On macOS, Claude credentials are read from the Keychain; on Windows and Linux they are read from the credential file written by the matching CLI (see [Provider setup](#provider-setup)).

---

## Actions

Each provider is a separate action. All of them work on **Keypad** (keys) and **Encoder** (Stream Deck+ dials).

| Action | What it shows | UUID |
|---|---|---|
| **Claude (Native)** | Claude Code session, weekly, Sonnet weekly, or a model-scoped weekly limit | `com.len.limits.progress` |
| **Codex (Native)** | Codex session or weekly usage, usage limit resets, credits balance | `com.len.limits.codex.progress` |
| **CodeRabbit (Native)** | CodeRabbit hourly remaining reviews (X of Y) and time to full capacity for a repository; billing-period reviews and spend are optional metrics | `com.len.limits.coderabbit` |
| **Antigravity (Native)** | Shared quota pools from `agy`: Gemini Models and Claude/GPT | `com.len.limits.antigravity` |
| **Gemini CLI (Native)** | Gemini CLI quota usage, per model | `com.len.limits.gemini-cli` |
| **MiniMax (Native)** | MiniMax M-series daily or weekly usage | `com.len.limits.minimax` |
| **Ollama Cloud (Native)** | Ollama Cloud session and weekly limits (legacy plans) or monthly included credits and purchased balance | `com.len.limits.ollama` |
| **OpenCode (Native)** | OpenCode Go 5-hour, weekly and monthly allowance, Zen budgets and balance | `com.len.limits.opencode` |
| **OpenRouter (Native)** | OpenRouter key spend limit & spend by day/week/month | `com.len.limits.openrouter` |
| **CodexBar backend** | Any enabled CodexBar provider, account and quota window | `com.len.limits.codexbar` |

### One metric per tile

Every action has a **Layout** setting:

- **Bars** (default) — the two-slot view, now with a metric picker for each slot.
- **Ring** — one large ring gauge showing a single metric, with its reset countdown in the middle.

Place the same action more than once to build a row of tiles, e.g. Claude Session, Claude Week, Codex Session and Codex Week side by side. Each tile keeps its own metric, and all tiles of a provider share a single API call, so extra tiles cost nothing. MiniMax, Ollama Cloud, OpenCode and OpenRouter tiles carry their own API key, so they are fetched once per distinct key — several tiles on the same key still cost one call, and tiles on different keys each show their own account. CodeRabbit tiles are cached per repository path; tiles on the same repository share one CLI call.

> **Claude note:** besides the session and weekly windows, Anthropic reports weekly limits scoped to a single model, such as Fable. The plugin lists whichever ones your account returns, so they appear in the metric picker as **Fable week (7d)** without any setup. Accounts without scoped limits keep exactly the metrics they had.

> **OpenCode note:** **Auto** uses the Go 5-hour window for Go, Go Plus and Go Teams keys. On a Zen workspace without Go it falls back to the most-used Console budget, then to the prepaid balance. Pick **5-Hour**, **Weekly**, **Monthly**, **Overall**, **Budget** or **Balance** explicitly to pin a metric.

> **CodeRabbit note:** the rolling hourly included-review allowance is reported per repository. Enter a folder inside a git repository in **Repository path**; the CLI must be installed and signed in (`coderabbit auth login`) on the machine running Stream Deck. **Auto** mirrors the CLI summary: the top bar is the hourly **Reviews** gauge (used percent, with the time to full capacity as its caption) and the bottom bar is **Remaining** (`X of Y`). A missing Repository path shows `Set repository path`; outside a git repository the allowance shows `—`. **Period** (billing-period review count) and **Spend** are optional account-wide metrics; **Overall** repeats the hourly gauge.

> **Ollama Cloud note:** `/api/balance` returns either legacy session and weekly limits or monthly included credits, depending on the plan. **Auto** follows whichever shape the key returns: **Session** and **Week** for legacy plans, **Included** and **Balance** for credit plans. Pick **Session**, **Week**, **Included**, **Overall** or **Balance** explicitly to pin a metric. Ollama allows 10 balance requests per minute per user, so avoid pressing the key repeatedly in quick succession.

> **Antigravity note:** models in each group share a plan-level quota. Choose a pool reported by `agy`, or **Overall** for the most used pool. Saved Gemini and Claude/GPT model selections migrate to their group's weekly pool after a successful refresh. A missing quota shows `no data`.

> **Codex note:** OpenAI currently exposes only a weekly window on Plus, Pro and Business plans ([issue #6](https://github.com/lenadweb/stream-deck-ai-limits/issues/6)). The plugin classifies windows by the duration the API reports, so the weekly usage lands on the **Weekly limit** metric even when the API delivers it in the primary slot. A tile set to **Session limit** shows `no data` until OpenAI brings the 5-hour window back.

### Used or remaining quota

In **Style → Quota display**, choose **Used quota** (default) or **Remaining quota** for each tile. Remaining gauges show, for example, **38% left** when 62% is used. Both rings and bars on keys and dials follow this setting; warning colors still reflect consumed quota, including a red value when nothing remains. Changing this setting redraws cached data without an extra provider request.

This applies to native quota windows, capped OpenCode/OpenRouter budget percentages, and CodexBar quota windows. Credits, reset counts, balances, absolute spending, CodexBar details and Azure connection status stay unchanged. Overall/Auto still selects the most consumed allowance. Unknown percentages show **—** in Remaining mode. Existing profiles keep Used quota without migration.

### Hold to open

A press always refreshes the tile. Optionally, every tile can also open something when held (about half a second): set **Hold to open** in its settings to

- **Application** — an app name (`Claude`, `Codex`) or a full path to an `.app` / `.exe`;
- **Web page** — e.g. your provider's usage or billing page;
- **Command** — any shell command, run in the folder you choose, so a CLI can start in the right project, e.g. on macOS `osascript -e 'tell app "Terminal" to do script "cd ~/project && claude"'`.

With **Nothing** selected (the default) the key behaves exactly as before and refreshes on press. When a target is set, the refresh happens on release instead, so a hold can be told apart from a tap. On Stream Deck + dials, push-and-hold or a long touch on the strip opens the target.

> **Security note:** a **Command** target is saved in the tile's settings and travels with exported profiles. Before using a profile from someone else, open each tile's settings and check what **Hold to open** runs.

---

## Provider setup

For most providers the plugin simply reads the credentials your CLI already wrote to disk, no copy-pasting tokens.

| Provider | How it authenticates | Where credentials come from |
|---|---|---|
| **Claude** | Automatic | macOS: Keychain (`Claude Code-credentials`), falling back to `~/.claude/.credentials.json`. Windows: `%USERPROFILE%\.claude\.credentials.json` |
| **Codex / ChatGPT** | Automatic | `~/.codex/auth.json` |
| **CodeRabbit** | Local CLI | Install the CodeRabbit CLI and run `coderabbit auth login`; enter a folder inside a git repository in the Property Inspector. Included reviews are reported per repository. |
| **Gemini CLI** | Automatic | `~/.gemini/oauth_creds.json` |
| **Antigravity** | Automatic | Install the Antigravity CLI (`agy`), run it in a terminal and sign in to your Google account. The plugin reads `agy /usage`; no separate plugin login is needed. |
| **MiniMax** | API key | Paste your key into the Property Inspector |
| **Ollama Cloud** | API key | Paste an API key from [ollama.com/settings/keys](https://ollama.com/settings/keys); legacy plans show Session and Week, credit plans show the monthly Included allowance and purchased balance |
| **OpenCode** | API key | Paste a personal API key from [OpenCode Console](https://opencode.ai/console) (Account → Personal API keys); Go and Zen workspaces are detected automatically |
| **OpenRouter** | API key | Paste a key from [openrouter.ai/keys](https://openrouter.ai/keys); pick what each bar shows (limit / spend by day, week, month, total) |
| **CodexBar backend** | Local CodexBar server | Start `codexbar serve`; configured providers load automatically when opening this action's settings |

Each action's Property Inspector offers a **Background** setting: keep the provider theme, choose a custom color, or select transparent. Transparency depends on Stream Deck's background compositing and may not reveal a custom background on every device or software version.

> **Tip:** Make sure the matching CLI (Claude Code, Codex, Gemini CLI) is installed and logged in first; that is what creates the credential files the plugin reads.

---

## CodexBar backend (optional)

The **CodexBar backend** action reads the local [`codexbar serve`](https://github.com/steipete/CodexBar) JSON API. It is useful for providers that do not have a dedicated native action here, while native actions remain independent and continue to work without CodexBar.

1. Install and configure CodexBar for the providers you use.
2. Start the local server: `codexbar serve` (the default address is `127.0.0.1:8080`).
3. Drag **CodexBar backend** onto a key or dial.
4. Its settings automatically load enabled providers. Choose a provider, account, and one or two quota windows; use the refresh icon if you change your CodexBar configuration. A non-default local port can be set in **Advanced** before loading.

The plugin connects only to `127.0.0.1`; it does not send CodexBar data or credentials to a remote host. CodexBar's desktop app and this backend action are macOS-oriented.

In addition to quota windows, the action exposes CodexBar's provider details and other displayable payload values, including credits, pace, identity, and data confidence. For OpenRouter this includes credits, API-key budget and spend, and the reported rate limit; each can be selected as a ring or bar metric.

In **Advanced**, you can start `codexbar serve`, see its status, and stop a server started by the current Stream Deck session. Server port and auto-start are shared by every CodexBar backend action, so multiple tiles use one server. You can also enable **Start CodexBar automatically if it isn't running**. This opt-in setting starts a locally installed CodexBar CLI only after the plugin cannot reach its configured loopback server.

---

## How it looks

Each provider renders on both keys and Stream Deck+ dials, with a brand‑matched theme and a rounded usage bar that shows the reset countdown inside it.

<div align="center">

<img src="generated/provider-assets/claude/key@2x.png" alt="Claude" width="120" />&nbsp;<img src="generated/provider-assets/codex/key@2x.png" alt="Codex" width="120" />&nbsp;<img src="generated/provider-assets/coderabbit/key@2x.png" alt="CodeRabbit" width="120" />&nbsp;<img src="generated/provider-assets/antigravity/key@2x.png" alt="Antigravity" width="120" />

<img src="generated/provider-assets/gemini-cli/key@2x.png" alt="Gemini CLI" width="120" />&nbsp;<img src="generated/provider-assets/minimax/key@2x.png" alt="MiniMax" width="120" />&nbsp;<img src="generated/provider-assets/ollama/key@2x.png" alt="Ollama Cloud" width="120" />&nbsp;<img src="generated/provider-assets/opencode/key@2x.png" alt="OpenCode" width="120" />&nbsp;<img src="generated/provider-assets/openrouter/key@2x.png" alt="OpenRouter" width="120" />

<img src="generated/provider-assets/claude/dial@2x.png" alt="Claude dial" width="220" />&nbsp;<img src="generated/provider-assets/coderabbit/dial@2x.png" alt="CodeRabbit dial" width="220" />&nbsp;<img src="generated/provider-assets/ollama/dial@2x.png" alt="Ollama Cloud dial" width="220" />&nbsp;<img src="generated/provider-assets/opencode/dial@2x.png" alt="OpenCode dial" width="220" />&nbsp;<img src="generated/provider-assets/openrouter/dial@2x.png" alt="OpenRouter dial" width="220" />

**[See the full gallery — keys & dials for every provider →](docs/showcase.md)**

</div>

---

## How it works

<p align="center">
  <img src="docs/architecture.svg" alt="AI Usage Limits architecture: Stream Deck keys and dials render normalized usage data from the plugin, @lenadweb/ai-limits, and provider credentials or APIs" width="100%">
</p>

The plugin is a thin rendering layer: it asks [`@lenadweb/ai-limits`](https://github.com/lenadweb/ai-limits) for a normalized usage summary per provider, then draws the progress bars and reset countdowns onto the key or dial.

---

## Development scripts

| Script | What it does |
|---|---|
| `npm run build` | Bundles the TypeScript into `com.len.limits.sdPlugin/bin/plugin.js` via Rollup. |
| `npm run watch` | Rebuilds on save and restarts the plugin in Stream Deck (`streamdeck restart`). |
| `npm run release` | Bumps the version, rebuilds, and packs a distributable `.streamDeckPlugin` file. |

---

## Troubleshooting

- **A provider shows no data:** confirm the matching CLI is installed and logged in, and that its credential file exists (see the table above).
- **Antigravity missing or unavailable:** run `agy --print /usage --print-timeout 20s --output-format json` in a terminal to check installation, sign-in and usage access, then press the Stream Deck key to retry. The plugin finds `agy` on `PATH` or at `~/.local/bin/agy` (`agy.exe` on Windows); a custom path can be set through `AGY_BIN` in the Stream Deck process environment. The settings panel reports missing CLI, timeout and usage errors.
- **CodeRabbit shows an error:** set **Repository path** to a folder inside a git repository, then run `coderabbit usage --agent` in that folder to check installation and login. The plugin finds `coderabbit` on `PATH`, at `~/.local/bin/coderabbit`, `/opt/homebrew/bin/coderabbit` or `/usr/local/bin/coderabbit`; a custom path can be set through `CODERABBIT_CLI_PATH` in the Stream Deck process environment. A `Set repository path` tile means the folder field is empty; `—` for Reviews means the folder is not a git repository.
- **MiniMax shows an error:** double-check the API key in the Property Inspector.
- **Ollama Cloud shows an error:** create an API key at [ollama.com/settings/keys](https://ollama.com/settings/keys) and paste it into the Property Inspector. A `Rate Limit` tile means more than 10 balance requests were made in a minute; wait a minute and press the key again. A `503` error means Ollama's balance reporting is temporarily unavailable.
- **OpenCode shows an error:** use a personal API key created in OpenCode Console, not a model-provider key. A key without Go or Console budgets returns `No subscription data`; Go/Go Plus/Go Teams and Zen workspaces are read from the same key.
- **Nothing appears after `npm run watch`:** make sure the Stream Deck app is running and on version 6.9+.

---

## Support

- **Marketplace listing:** [AI Usage Limits on Elgato Marketplace](https://marketplace.elgato.com/product/ai-usage-limits-b78ef6c4-0165-4bf2-8ba8-889f723e915f)
- **Bugs & feature requests:** [GitHub issues](https://github.com/lenadweb/stream-deck-ai-limits/issues)

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and file ideas or bugs in the [issue tracker](https://github.com/lenadweb/stream-deck-ai-limits/issues).

---

## License

[MIT](LICENSE) (c) [lenadweb](https://github.com/lenadweb)
