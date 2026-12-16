# How it looks

Every provider renders on both **keys** (144×144) and **Stream Deck+ dials** (200×100), with a brand‑matched theme, a rounded usage bar with the reset countdown inside it, and a color‑coded state (normal → amber → red).

The previews below are generated straight from the plugin's own renderer (see [`generated/provider-assets`](../generated/provider-assets)).

---

## Claude

Session and weekly windows with reset countdowns.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/claude/key@2x.png" alt="Claude key" width="144" /> | <img src="../generated/provider-assets/claude/dial@2x.png" alt="Claude dial" width="240" /> |

## Codex

Codex / ChatGPT plan usage for the current session and week.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/codex/key@2x.png" alt="Codex key" width="144" /> | <img src="../generated/provider-assets/codex/dial@2x.png" alt="Codex dial" width="240" /> |

## CodeRabbit

Rolling hourly included-review allowance for the repository configured on the tile: used percent with time to full capacity, and the remaining count (X of Y). Period reviews and spend remain optional metrics.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/coderabbit/key@2x.png" alt="CodeRabbit key" width="144" /> | <img src="../generated/provider-assets/coderabbit/dial@2x.png" alt="CodeRabbit dial" width="240" /> |

## Antigravity

Shared Gemini and Claude/GPT quota pools from the Antigravity CLI (`agy`) on a single key.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/antigravity/key@2x.png" alt="Antigravity key" width="144" /> | <img src="../generated/provider-assets/antigravity/dial@2x.png" alt="Antigravity dial" width="240" /> |

## Gemini CLI

Overall (most‑constrained) quota, or a specific model you pick.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/gemini-cli/key@2x.png" alt="Gemini CLI key" width="144" /> | <img src="../generated/provider-assets/gemini-cli/dial@2x.png" alt="Gemini CLI dial" width="240" /> |

## MiniMax

Daily and weekly coding‑plan usage.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/minimax/key@2x.png" alt="MiniMax key" width="144" /> | <img src="../generated/provider-assets/minimax/dial@2x.png" alt="MiniMax dial" width="240" /> |

## Ollama Cloud

Legacy plans show Session and Week windows; credit plans show the monthly Included allowance and the purchased credit balance.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/ollama/key@2x.png" alt="Ollama Cloud key" width="144" /> | <img src="../generated/provider-assets/ollama/dial@2x.png" alt="Ollama Cloud dial" width="240" /> |

## OpenCode

Go (Go, Go Plus, Go Teams) shows the 5-hour, weekly and monthly allowance. Zen workspaces show the most-used Console budget and the prepaid balance.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/opencode/key@2x.png" alt="OpenCode key" width="144" /> | <img src="../generated/provider-assets/opencode/dial@2x.png" alt="OpenCode dial" width="240" /> |

## OpenRouter

A key **limit** renders as a usage bar, while spend windows (today / week / month / total) render as a **headline dollar value** — so an unlimited key never shows an empty bar.

| Key | Dial |
|:---:|:---:|
| <img src="../generated/provider-assets/openrouter/key@2x.png" alt="OpenRouter key" width="144" /> | <img src="../generated/provider-assets/openrouter/dial@2x.png" alt="OpenRouter dial" width="240" /> |

---

> Tip: the provider name above the bars can be hidden per action via **Display → Show provider name** in the Property Inspector, which gives the metrics a little more room.
