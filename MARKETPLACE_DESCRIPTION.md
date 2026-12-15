Open source: https://github.com/lenadweb/stream-deck-ai-limits

AI Usage Limits is a Stream Deck plugin that tracks AI usage limits, rate limits and quota reset times right on your keys and Stream Deck+ dials. Monitor Claude Code, Codex (ChatGPT), CodeRabbit, Gemini CLI, Antigravity, MiniMax, Ollama Cloud, OpenCode and OpenRouter usage at a glance, without opening a terminal, dashboard or billing page. Know how much of your AI coding quota is left before you hit the limit.

Features:

- Live usage percentages and reset countdowns, refreshed automatically.
- Session, weekly and monthly limits, credits, balances and spend, depending on the provider.
- Show used or remaining quota on each key.
- Two layouts: **Bars** for two metrics at once, or **Ring** for one large gauge.
- Four sizes: Compact, Default, Large and Extra Large.
- Every key picks its own metric, so one action can be placed several times.
- Works on Stream Deck keys and Stream Deck+ dials.
- Native actions for every provider above, plus an optional CodexBar backend action for advanced users.

How it looks:

- Color-coded bars turn amber and red as you approach a limit, with countdowns like `3h 33m` or `4d 3h`.
- Every provider has its own theme; the provider name can be hidden.
- Missing data shows `no data` instead of a misleading 0%.

Getting started:

1. Install the plugin and restart Stream Deck if needed.
2. Drag a provider action onto a key or dial.
3. Sign in to the service locally, or paste an API key where needed.
4. Press the key once to load your usage.

Supported providers:

- **Claude Code:** 5-hour session, weekly or model-specific weekly limit.
- **Codex (ChatGPT):** session, weekly, usage-limit resets or credits balance.
- **CodeRabbit:** rolling hourly included-review allowance for the repository configured on the tile — used percent with the time to full capacity, and remaining reviews (`X of Y`). Billing-period review count and spend are optional metrics.
- **Gemini CLI:** per-model quota or the overall view.
- **Antigravity:** shared quota pools from the `agy` CLI, or the most-used pool.
- **MiniMax:** daily or weekly usage, with your API key.
- **Ollama Cloud:** session, weekly, monthly included credits or purchased balance, with an API key from ollama.com/settings/keys.
- **OpenCode:** Go 5-hour, weekly and monthly allowance, Zen budgets and balance, with a personal API key from OpenCode Console.
- **OpenRouter:** key spend limit, or spend by day, week, month or all time, with your API key.
- **CodexBar backend (optional, for advanced users):** start `codexbar serve`, then choose a provider, account, quota windows and theme.

Claude Code, Codex, CodeRabbit, Gemini CLI and Antigravity reuse the sign-in their own tools store locally, so no API key is needed. Tiles using the same API key share one request, so extra tiles cost nothing.

Refresh:

- Key press, or dial push, touch or rotate, forces an immediate refresh.
- Background refresh keeps values current, and cached values appear instantly when switching pages or profiles.

Notes:

- A provider may show an error until its local sign-in or API key is available.
- Antigravity reads usage from the `agy` CLI on `PATH` or in `~/.local/bin`; the settings panel has setup hints.
- CodeRabbit reads usage from the `coderabbit` CLI; set Repository path to a folder inside a git repository in the tile settings. Included reviews are repository-scoped, and the tile defaults to the hourly gauge plus remaining count (`X of Y`).
- The CodexBar backend is optional, for advanced users, macOS-oriented and local-only (`127.0.0.1`). Every other provider works without it.
- Some Codex plans expose only a weekly window; a session tile shows `no data` until OpenAI brings it back.
- Ollama Cloud allows 10 balance requests per minute; avoid pressing the key rapidly.
- Works on macOS and Windows.

Want support for another AI provider? Send feedback and tell us which one to add next.
