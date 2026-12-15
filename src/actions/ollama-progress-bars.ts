import { action } from "@elgato/streamdeck";
import { LimitsClient, ModelUsage, ProviderName, StandardUsageResult } from "@lenadweb/ai-limits";
import { OllamaMetric, OllamaSettings, TileLayout } from "../interfaces/settings";
import { BaseMonitoringAction } from "./base-monitoring-action";
import { ServiceTheme } from "../interfaces/theme";
import { Slot } from "../ui/progress-bar-renderer";
import { formatTimeUntil } from "../utils/time-formatter";
import { streamDeckLogger } from "../services/limits-manager";

const METRIC_LABELS: Record<OllamaMetric, string> = {
    auto: "Auto",
    session: "Session",
    weekly: "Week",
    included: "Included",
    balance: "Balance",
    overall: "Overall"
};

const BUCKETS: Partial<Record<OllamaMetric, string>> = {
    session: "session",
    weekly: "weekly",
    included: "included"
};

@action({ UUID: "com.len.limits.ollama" })
export class OllamaProgressBars extends BaseMonitoringAction<OllamaSettings> {
    protected readonly providerName = ProviderName.Ollama;
    protected readonly themeName: ServiceTheme = "ollama";

    protected override fetchKey(settings: OllamaSettings | undefined): string {
        return settings?.apiKey?.trim() || "";
    }

    protected override async fetchProviderUsage(ev: any): Promise<StandardUsageResult> {
        const apiKey = this.fetchKey(ev?.payload?.settings);
        if (!apiKey) {
            return {
                provider: this.providerName,
                overallUsagePercent: null,
                overallResetTime: null,
                error: { code: "AUTH", message: "Auth Required" }
            };
        }

        const client = new LimitsClient({ ollama: { apiKey }, logger: streamDeckLogger });
        return client.fetchUsage(this.providerName);
    }

    protected getDisplayData(ev: any, result: StandardUsageResult) {
        const settings = (ev?.payload?.settings ?? {}) as OllamaSettings;
        const layout: TileLayout = settings.layout ?? "bars";

        if (layout === "ring") {
            return this.tileDisplay([
                this.metricSlot(this.resolveMetric(settings.metric, "ring", result), result)
            ], layout);
        }

        return this.tileDisplay([
            this.metricSlot(this.resolveMetric(settings.topMetric, "top", result), result),
            this.metricSlot(this.resolveMetric(settings.bottomMetric, "bottom", result), result)
        ], layout);
    }

    /**
     * "Auto" follows the balance shape the account reports: legacy plans show
     * Session and Week, credit plans show the monthly Included allowance and the
     * purchased balance.
     */
    private resolveMetric(
        metric: OllamaMetric | undefined,
        position: "ring" | "top" | "bottom",
        result: StandardUsageResult
    ): OllamaMetric {
        if (metric && metric !== "auto") return metric;

        if (result.perModel?.session) return position === "bottom" ? "weekly" : "session";
        if (result.perModel?.included) return position === "bottom" ? "balance" : "included";
        if (result.perModel?.purchased_balance) return "balance";
        return "overall";
    }

    private metricSlot(metric: OllamaMetric, result: StandardUsageResult): Slot {
        const label = METRIC_LABELS[metric] ?? metric;

        if (metric === "overall") return this.overallSlot(result);
        if (metric === "balance") return this.balanceSlot(result, "Balance");

        const bucketKey = BUCKETS[metric];
        const bucket = bucketKey ? result.perModel?.[bucketKey] : undefined;
        return bucket ? this.gauge(label, bucket) : this.missing(label);
    }

    private overallSlot(result: StandardUsageResult): Slot {
        if (result.overallUsagePercent === null) {
            if (result.perModel?.purchased_balance) return this.balanceSlot(result, "Overall");
            return this.missing("Overall");
        }

        return {
            kind: "gauge",
            label: "Overall",
            percent: result.overallUsagePercent,
            caption: result.overallResetTime ? formatTimeUntil(result.overallResetTime) : undefined
        };
    }

    private balanceSlot(result: StandardUsageResult, label: string): Slot {
        const bucket = result.perModel?.purchased_balance;
        if (!bucket) return this.missing(label);

        const valueText = bucket.displayName?.replace(/^Purchased balance:\s*/i, "") || "—";
        return { kind: "stat", label, valueText };
    }

    private gauge(label: string, bucket: ModelUsage): Slot {
        return {
            kind: "gauge",
            label,
            percent: bucket.usagePercent,
            caption: bucket.resetTime ? formatTimeUntil(bucket.resetTime) : undefined
        };
    }

    private missing(label: string): Slot {
        return { kind: "stat", label, valueText: "—", caption: "no data", muted: true };
    }
}
