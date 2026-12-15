/** Percentage displayed by quota gauges; omitted settings retain Used. */
export type QuotaDisplay = "used" | "remaining";

export interface QuotaDisplaySettings {
    quotaDisplay?: QuotaDisplay;
}

export type ProgressBarSettings = Record<string, any> & QuotaDisplaySettings;

/** How a single tile lays out its data: one ring gauge, or the two-slot bar view. */
export type TileLayout = "ring" | "bars";

/**
 * How large a tile draws itself. One preset scales the labels, values, reset
 * times, progress bars and ring gauge together.
 */
export type TileSize = "compact" | "default" | "large" | "xlarge";

/**
 * One of the fixed windows, or the bucket key of a weekly limit scoped to a single
 * model, e.g. `7d_fable_quota`. Anthropic reports the scoped ones per account, so
 * they cannot be enumerated up front.
 */
export type ClaudeMetric = "session" | "weekly" | "weeklySonnet" | (string & {});

/** A model-scoped weekly limit as the picker lists it: its bucket key and a name. */
export interface ClaudeScope {
    key: string;
    label: string;
}

export interface ClaudeSettings extends ProgressBarSettings {
    layout?: TileLayout;
    size?: TileSize;
    /** Metric shown by the ring layout. */
    metric?: ClaudeMetric;
    /** Metrics shown by the bars layout. */
    topMetric?: ClaudeMetric;
    bottomMetric?: ClaudeMetric;
    /** Scoped limits seen on the last fetch, so the picker works offline. */
    availableScopes?: ClaudeScope[];
}

export type CodexMetric = "session" | "weekly" | "resetCredits" | "credits" | "none";

/** Pre-0.2 setting: the bottom slot of the (then only) bar layout. Migrated on read. */
export type CodexSecondaryMetric = "credits" | "resetCredits" | "none";

export interface CodexSettings extends ProgressBarSettings {
    layout?: TileLayout;
    size?: TileSize;
    metric?: CodexMetric;
    topMetric?: CodexMetric;
    bottomMetric?: CodexMetric;
    secondaryMetric?: CodexSecondaryMetric;
}

export interface GeminiSettings extends QuotaDisplaySettings {
    layout?: TileLayout;
    size?: TileSize;
    /** Model shown by the ring layout; empty string means the overall quota. */
    model?: string;
    topModel?: string;
    bottomModel?: string;
    availableModels?: string[];
    [key: string]: any;
}

export interface AntigravitySettings extends QuotaDisplaySettings {
    layout?: TileLayout;
    size?: TileSize;
    /** Quota bucket ids from agy; the model keys are retained for saved profiles. */
    model?: string;
    topModel?: string;
    bottomModel?: string;
    availableModels?: string[];
    availableModelLabels?: Record<string, string>;
    [key: string]: any;
}

export type MiniMaxMetric = "daily" | "weekly";

export interface MiniMaxSettings extends QuotaDisplaySettings {
    apiKey?: string;
    layout?: TileLayout;
    size?: TileSize;
    metric?: MiniMaxMetric;
    topMetric?: MiniMaxMetric;
    bottomMetric?: MiniMaxMetric;
    [key: string]: any;
}

export type OllamaMetric = "auto" | "session" | "weekly" | "included" | "balance" | "overall";

export interface OllamaSettings extends QuotaDisplaySettings {
    apiKey?: string;
    layout?: TileLayout;
    size?: TileSize;
    metric?: OllamaMetric;
    topMetric?: OllamaMetric;
    bottomMetric?: OllamaMetric;
    [key: string]: any;
}

export type CodeRabbitMetric = "auto" | "hourly" | "remaining" | "period" | "spend" | "overall";

export interface CodeRabbitSettings extends QuotaDisplaySettings {
    /** Folder inside a git repository; the hourly included-review allowance is reported for it. */
    repositoryPath?: string;
    layout?: TileLayout;
    size?: TileSize;
    metric?: CodeRabbitMetric;
    topMetric?: CodeRabbitMetric;
    bottomMetric?: CodeRabbitMetric;
    [key: string]: any;
}

export type OpenCodeMetric = "auto" | "rolling" | "weekly" | "monthly" | "budget" | "balance" | "overall";

export interface OpenCodeSettings extends QuotaDisplaySettings {
    apiKey?: string;
    layout?: TileLayout;
    size?: TileSize;
    metric?: OpenCodeMetric;
    topMetric?: OpenCodeMetric;
    bottomMetric?: OpenCodeMetric;
    [key: string]: any;
}

export type OpenRouterMetric = "limit" | "daily" | "weekly" | "monthly" | "total";

export interface OpenRouterSettings extends QuotaDisplaySettings {
    apiKey?: string;
    layout?: TileLayout;
    size?: TileSize;
    metric?: OpenRouterMetric;
    topMetric?: OpenRouterMetric;
    bottomMetric?: OpenRouterMetric;
    [key: string]: any;
}

/** A CodexBar window id: primary/secondary/tertiary or an `extra:<id>` window. */
export type CodexBarMetric = string;

/** The existing provider palettes available to a generic CodexBar tile. */
export type CodexBarTheme = "codexbar" | "codex" | "claude" | "gemini-cli" | "antigravity" | "minimax" | "ollama" | "opencode" | "openrouter" | "coderabbit";

export interface CodexBarSettings extends QuotaDisplaySettings {
    /** Provider identifier as reported by CodexBar; it is selected from the discovered list. */
    providerId?: string;
    /** CodexBar's optional account label for providers with multiple accounts. */
    account?: string;
    port?: number;
    /** Explicit opt-in to start a locally installed CodexBar CLI when its server is unavailable. */
    autoStart?: boolean;
    layout?: TileLayout;
    size?: TileSize;
    metric?: CodexBarMetric;
    topMetric?: CodexBarMetric;
    bottomMetric?: CodexBarMetric;
    theme?: CodexBarTheme;
    showProviderName?: boolean;
    [key: string]: any;
}
