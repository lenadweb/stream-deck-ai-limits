import { action } from "@elgato/streamdeck";
import { LimitsClient, ModelUsage, ProviderName, StandardUsageResult } from "@lenadweb/ai-limits";
import { CodeRabbitMetric, CodeRabbitSettings, TileLayout } from "../interfaces/settings";
import { BaseMonitoringAction } from "./base-monitoring-action";
import { ServiceTheme } from "../interfaces/theme";
import { Slot } from "../ui/progress-bar-renderer";
import { formatTimeUntil } from "../utils/time-formatter";
import { streamDeckLogger } from "../services/limits-manager";

const METRIC_LABELS: Record<CodeRabbitMetric, string> = {
    auto: "Auto",
    hourly: "Reviews",
    remaining: "Remaining",
    period: "Period",
    spend: "Spend",
    overall: "Overall"
};

@action({ UUID: "com.len.limits.coderabbit" })
export class CodeRabbitProgressBars extends BaseMonitoringAction<CodeRabbitSettings> {
    protected readonly providerName = ProviderName.CodeRabbit;
    protected readonly themeName: ServiceTheme = "coderabbit";

    protected override fetchKey(settings: CodeRabbitSettings | undefined): string {
        return settings?.repositoryPath?.trim() || "";
    }

    protected override async fetchProviderUsage(ev: any): Promise<StandardUsageResult> {
        const repositoryPath = this.fetchKey(ev?.payload?.settings);
        if (!repositoryPath) {
            return {
                provider: this.providerName,
                overallUsagePercent: null,
                overallResetTime: null,
                error: { code: "AUTH", message: "Set repository path" }
            };
        }
        const client = new LimitsClient({
            coderabbit: { repositoryPath },
            logger: streamDeckLogger
        });
        return client.fetchUsage(this.providerName);
    }

    protected getDisplayData(ev: any, result: StandardUsageResult) {
        const settings = (ev?.payload?.settings ?? {}) as CodeRabbitSettings;
        const layout: TileLayout = settings.layout ?? "bars";

        if (layout === "ring") {
            return this.tileDisplay([
                this.metricSlot(this.resolveMetric(settings.metric, "ring"), result)
            ], layout);
        }

        return this.tileDisplay([
            this.metricSlot(this.resolveMetric(settings.topMetric, "top"), result),
            this.metricSlot(this.resolveMetric(settings.bottomMetric, "bottom"), result)
        ], layout);
    }

    /**
     * "Auto" mirrors the CLI summary: the hourly included-review allowance as the
     * gauge (with the time to full capacity) and the remaining count below.
     * Billing-period stats stay explicit options and never replace the quota.
     */
    private resolveMetric(metric: CodeRabbitMetric | undefined, position: "ring" | "top" | "bottom"): CodeRabbitMetric {
        if (metric && metric !== "auto") return metric;
        return position === "bottom" ? "remaining" : "hourly";
    }

    private metricSlot(metric: CodeRabbitMetric, result: StandardUsageResult): Slot {
        const label = METRIC_LABELS[metric] ?? metric;

        if (metric === "overall") return this.overallSlot(result);
        if (metric === "remaining") return this.remainingSlot(result);
        if (metric === "period") return this.statSlot(result.perModel?.period_reviews, "Period", /^Period reviews:\s*/i);
        if (metric === "spend") return this.statSlot(result.perModel?.spend, "Spend", /^Spend:\s*/i);

        const bucket = result.perModel?.included_reviews;
        return bucket ? this.gauge(label, bucket) : this.missing(label);
    }

    private remainingSlot(result: StandardUsageResult): Slot {
        const bucket = result.perModel?.included_reviews;
        if (!bucket || typeof bucket.remainingAmount !== "number" || typeof bucket.limitAmount !== "number") {
            return this.missing("Remaining");
        }
        return {
            kind: "stat",
            label: "Remaining",
            valueText: `${bucket.remainingAmount} of ${bucket.limitAmount}`
        };
    }

    private overallSlot(result: StandardUsageResult): Slot {
        if (result.overallUsagePercent === null) return this.missing("Overall");

        return {
            kind: "gauge",
            label: "Overall",
            percent: result.overallUsagePercent,
            caption: result.overallResetTime ? formatTimeUntil(result.overallResetTime) : undefined
        };
    }

    private statSlot(bucket: ModelUsage | undefined, label: string, prefix: RegExp): Slot {
        if (!bucket) return this.missing(label);
        const valueText = bucket.displayName?.replace(prefix, "") || "—";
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
