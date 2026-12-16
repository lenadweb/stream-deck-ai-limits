import test, { after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { chmodSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { rollup } from "rollup";
import ts from "typescript";
import { mapCodeRabbitUsage } from "@lenadweb/ai-limits";

const io = { ui: { action: { manifestId: "com.len.limits.coderabbit" } } };
globalThis.__coderabbitTestIO = io;
after(() => { delete globalThis.__coderabbitTestIO; });

const bundle = await rollup({
    input: path.resolve("src/actions/coderabbit-progress-bars.ts"),
    onwarn(warning, warn) {
        if (warning.code !== "THIS_IS_UNDEFINED") warn(warning);
    },
    plugins: [{
        name: "test-runtime",
        resolveId(source, importer) {
            if (source === "@elgato/streamdeck") return "\0sdk";
            if (source.endsWith("/services/limits-manager")) return "\0manager";
            if (source === "@lenadweb/ai-limits") {
                return { id: import.meta.resolve(source), external: true };
            }
            if (source.startsWith(".")) return path.resolve(path.dirname(importer), source) + ".ts";
        },
        load(id) {
            if (id === "\0sdk") return `
                export class SingletonAction {}
                export const action = () => (target) => target;
                export default { ui: globalThis.__coderabbitTestIO.ui,
                    logger: { info() {}, error() {} } };`;
            if (id === "\0manager") return `
                export const streamDeckLogger = { log() {}, error() {} };
                export class LimitsManager {
                    static getInstance() { return { getClient: () => null }; }
                }`;
        },
        transform(source, id) {
            if (!id.endsWith(".ts")) return;
            return ts.transpileModule(source, { compilerOptions: {
                target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext
            }}).outputText;
        }
    }]
});
const { output } = await bundle.generate({ format: "esm" });
await bundle.close();
const { CodeRabbitProgressBars } = await import("data:text/javascript;base64," + Buffer.from(output[0].code).toString("base64"));

function tile(id, settings = {}, controller = "Keypad") {
    return {
        action: { id, setImage: async () => {}, setFeedback: async () => {}, setSettings: async () => {} },
        payload: { settings, controller }
    };
}

test("tile background settings reach the rendered key", async () => {
    const action = new CodeRabbitProgressBars();
    const key = tile("background", { backgroundMode: "color", backgroundColor: "#123456" });
    let image;
    key.action.setImage = async (value) => { image = value; };
    await action.drawPlaceholder(key);
    assert.match(Buffer.from(image.split(",")[1], "base64").toString(), /fill="#123456"/);
    key.payload.settings.backgroundMode = "transparent";
    await action.drawPlaceholder(key);
    assert.doesNotMatch(Buffer.from(image.split(",")[1], "base64").toString(), /<rect width="144" height="144"/);
});

const EVENT = {
    type: "status",
    phase: "usage",
    status: "partial",
    includedReviews: {
        state: "available",
        repository: "example/repository",
        fullCapacityInMs: 3429440,
        limit: 10,
        remaining: 7,
        rollingWindowMs: 3600000
    },
    billingPeriod: { state: "available", reviewsCount: 89, spendCents: 0 }
};

const usage = mapCodeRabbitUsage(EVENT, Date.now());
const billingOnly = mapCodeRabbitUsage({
    phase: "usage",
    includedReviews: { state: "unavailable", reason: "not_git_repository" },
    billingPeriod: { state: "available", reviewsCount: 12, spendCents: 125 }
}, Date.now());

test("auto defaults follow hourly reviews and the remaining count", () => {
    const action = new CodeRabbitProgressBars();
    const bars = action.getDisplayData(tile("key"), usage).slots;
    assert.equal(bars[0].kind, "gauge");
    assert.equal(bars[0].label, "Reviews");
    assert.equal(bars[0].percent, 30);
    assert.match(bars[0].caption, /\d/);
    assert.equal(bars[1].kind, "stat");
    assert.equal(bars[1].label, "Remaining");
    assert.equal(bars[1].valueText, "7 of 10");

    const ring = action.getDisplayData(tile("key", { layout: "ring" }), usage).ring;
    assert.equal(ring.label, "Reviews");
    assert.equal(ring.percent, 30);
});

test("auto keeps quota slots empty when included reviews are unavailable; billing stats stay explicit", () => {
    const action = new CodeRabbitProgressBars();
    const bars = action.getDisplayData(tile("key"), billingOnly).slots;
    assert.equal(bars[0].kind, "stat");
    assert.equal(bars[0].label, "Reviews");
    assert.equal(bars[0].valueText, "—");
    assert.equal(bars[0].muted, true);
    assert.equal(bars[1].kind, "stat");
    assert.equal(bars[1].label, "Remaining");
    assert.equal(bars[1].valueText, "—");
    assert.equal(bars[1].muted, true);

    const ring = action.getDisplayData(tile("key", { layout: "ring" }), billingOnly).ring;
    assert.equal(ring.label, "Reviews");
    assert.equal(ring.valueText, "—");

    const explicit = action.getDisplayData(
        tile("key", { topMetric: "period", bottomMetric: "spend" }),
        billingOnly
    ).slots;
    assert.equal(explicit[0].kind, "stat");
    assert.equal(explicit[0].label, "Period");
    assert.equal(explicit[0].valueText, "12");
    assert.equal(explicit[1].label, "Spend");
    assert.equal(explicit[1].valueText, "$1.25");
});

test("explicit metrics select hourly, remaining, overall, period and spend", () => {
    const action = new CodeRabbitProgressBars();
    const slots = action.getDisplayData(
        tile("key", { topMetric: "remaining", bottomMetric: "spend" }),
        usage
    ).slots;
    assert.equal(slots[0].label, "Remaining");
    assert.equal(slots[0].valueText, "7 of 10");
    assert.equal(slots[1].label, "Spend");
    assert.equal(slots[1].valueText, "$0.00");

    const overall = action.getDisplayData(tile("key", { topMetric: "overall", bottomMetric: "remaining" }), usage).slots;
    assert.equal(overall[0].label, "Overall");
    assert.equal(overall[0].percent, 30);
    assert.equal(overall[1].valueText, "7 of 10");

    const period = action.getDisplayData(tile("key", { layout: "ring", metric: "period" }), usage).ring;
    assert.equal(period.label, "Period");
    assert.equal(period.valueText, "89");

    const spend = action.getDisplayData(tile("key", { layout: "ring", metric: "spend" }), billingOnly).ring;
    assert.equal(spend.label, "Spend");
    assert.equal(spend.valueText, "$1.25");

    const hourly = action.getDisplayData(tile("key", { layout: "ring", metric: "hourly" }), usage).ring;
    assert.equal(hourly.label, "Reviews");
    assert.equal(hourly.percent, 30);

    const remaining = action.getDisplayData(tile("key", { layout: "ring", metric: "remaining" }), usage).ring;
    assert.equal(remaining.label, "Remaining");
    assert.equal(remaining.valueText, "7 of 10");
});

test("missing metric bucket shows no data instead of zero", () => {
    const action = new CodeRabbitProgressBars();
    const slots = action.getDisplayData(
        tile("key", { topMetric: "hourly", bottomMetric: "overall" }),
        billingOnly
    ).slots;
    assert.equal(slots[0].kind, "stat");
    assert.equal(slots[0].label, "Reviews");
    assert.equal(slots[0].valueText, "—");
    assert.equal(slots[0].muted, true);
    assert.equal(slots[1].label, "Overall");
    assert.equal(slots[1].valueText, "—");

    const empty = action.getDisplayData(
        tile("key", { topMetric: "auto", bottomMetric: "auto" }),
        { overallUsagePercent: null, overallResetTime: null, perModel: {} }
    ).slots;
    assert.equal(empty[0].label, "Reviews");
    assert.equal(empty[0].valueText, "—");
    assert.equal(empty[1].label, "Remaining");
    assert.equal(empty[1].valueText, "—");
});

test("empty repository path asks for one instead of falling back to billing", async () => {
    const action = new CodeRabbitProgressBars();
    const result = await action.fetchProviderUsage(tile("key", { repositoryPath: "   " }));
    assert.deepEqual(result.error, { code: "AUTH", message: "Set repository path" });
    assert.equal(result.perModel, undefined);
});

test("fetches usage through the local coderabbit CLI in the configured repository", {
    skip: process.platform === "win32" ? "fake coderabbit is a shell script" : false
}, async () => {
    const repo = mkdtempSync(path.join(tmpdir(), "ai-limits-sd-repo-"));
    const binDir = mkdtempSync(path.join(tmpdir(), "ai-limits-sd-bin-"));
    const record = path.join(mkdtempSync(path.join(tmpdir(), "ai-limits-sd-record-")), "record.txt");
    const bin = path.join(binDir, "coderabbit");
    writeFileSync(bin, `#!/bin/sh
echo "args=$*" > "${record}"
echo "env=$CODERABBIT_CLI_DISABLE_AUTO_UPDATE" >> "${record}"
pwd -P >> "${record}"
cat <<'JSON'
${JSON.stringify(EVENT)}
JSON
`);
    chmodSync(bin, 0o755);

    const previousPath = process.env.PATH;
    process.env.PATH = `${binDir}:${previousPath}`;
    try {
        const action = new CodeRabbitProgressBars();
        const result = await action.fetchProviderUsage(tile("key", { repositoryPath: repo }));

        assert.equal(result.error, undefined);
        assert.equal(result.overallUsagePercent, 30);
        assert.equal(result.perModel.included_reviews.remainingAmount, 7);
        assert.equal(result.perModel.period_reviews.displayName, "Period reviews: 89");

        const lines = readFileSync(record, "utf8").trim().split("\n");
        assert.equal(lines[0], "args=usage --agent");
        assert.equal(lines[1], "env=true");
        assert.equal(lines[2], realpathSync(repo));
    } finally {
        process.env.PATH = previousPath;
        rmSync(repo, { recursive: true, force: true });
        rmSync(binDir, { recursive: true, force: true });
    }
});
