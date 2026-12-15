import test, { after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { rollup } from "rollup";
import ts from "typescript";
import { mapOllamaUsage } from "@lenadweb/ai-limits";

const io = { client: null, ui: { action: { manifestId: "com.len.limits.ollama" } } };
globalThis.__ollamaTestIO = io;
after(() => { delete globalThis.__ollamaTestIO; });

const bundle = await rollup({
    input: path.resolve("src/actions/ollama-progress-bars.ts"),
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
                export default { ui: globalThis.__ollamaTestIO.ui,
                    logger: { info() {}, error() {} } };`;
            if (id === "\0manager") return `export const streamDeckLogger = { info() {}, error() {} };
                export class LimitsManager {
                    static getInstance() { return { getClient: () => globalThis.__ollamaTestIO.client }; }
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
const { OllamaProgressBars } = await import("data:text/javascript;base64," + Buffer.from(output[0].code).toString("base64"));

function tile(id, settings = {}, controller = "Keypad") {
    return {
        action: { id, setImage: async () => {}, setFeedback: async () => {}, setSettings: async () => {} },
        payload: { settings, controller }
    };
}

test("tile background settings reach the rendered key", async () => {
    const action = new OllamaProgressBars();
    const key = tile("background", { backgroundMode: "color", backgroundColor: "#123456" });
    let image;
    key.action.setImage = async (value) => { image = value; };
    await action.drawPlaceholder(key);
    assert.match(Buffer.from(image.split(",")[1], "base64").toString(), /fill="#123456"/);
    key.payload.settings.backgroundMode = "transparent";
    await action.drawPlaceholder(key);
    assert.doesNotMatch(Buffer.from(image.split(",")[1], "base64").toString(), /<rect width="144" height="144"/);
});

const legacyUsage = mapOllamaUsage({
    included: {
        session: { remaining_percent: 80, resets_at: "2026-12-15T22:00:00Z" },
        weekly: { remaining_percent: 60, resets_at: "2026-12-21T00:00:00Z" }
    },
    purchased: { balance_usd: 3.5 }
});

const creditUsage = mapOllamaUsage({
    included: {
        balance_usd: 25,
        allowance_usd: 100,
        period: { from: "2026-11-15T00:00:00Z", until: "2026-12-15T00:00:00Z" }
    },
    purchased: { balance_usd: 12.5 }
});

test("auto defaults follow legacy session and week windows", () => {
    const action = new OllamaProgressBars();
    const bars = action.getDisplayData(tile("key"), legacyUsage).slots;
    assert.equal(bars[0].label, "Session");
    assert.equal(bars[0].percent, 20);
    assert.equal(bars[1].label, "Week");
    assert.equal(bars[1].percent, 40);
    assert.match(bars[0].caption, /\d/);

    const ring = action.getDisplayData(tile("key", { layout: "ring" }), legacyUsage).ring;
    assert.equal(ring.label, "Session");
    assert.equal(ring.percent, 20);
});

test("auto defaults follow credit plan included credits and purchased balance", () => {
    const action = new OllamaProgressBars();
    const bars = action.getDisplayData(tile("key"), creditUsage).slots;
    assert.equal(bars[0].label, "Included");
    assert.equal(bars[0].percent, 75);
    assert.equal(bars[1].kind, "stat");
    assert.equal(bars[1].label, "Balance");
    assert.equal(bars[1].valueText, "$12.5");

    const ring = action.getDisplayData(tile("key", { layout: "ring" }), creditUsage).ring;
    assert.equal(ring.label, "Included");
    assert.equal(ring.percent, 75);
});

test("explicit metrics select windows, overall and balance", () => {
    const action = new OllamaProgressBars();
    const legacySlots = action.getDisplayData(
        tile("key", { topMetric: "weekly", bottomMetric: "balance" }),
        legacyUsage
    ).slots;
    assert.equal(legacySlots[0].label, "Week");
    assert.equal(legacySlots[0].percent, 40);
    assert.equal(legacySlots[1].kind, "stat");
    assert.equal(legacySlots[1].valueText, "$3.5");

    const creditOverall = action.getDisplayData(
        tile("key", { topMetric: "overall", bottomMetric: "session" }),
        creditUsage
    ).slots;
    assert.equal(creditOverall[0].label, "Overall");
    assert.equal(creditOverall[0].percent, 75);
    assert.equal(creditOverall[1].kind, "stat");
    assert.equal(creditOverall[1].valueText, "—");

    const balance = action.getDisplayData(tile("key", { layout: "ring", metric: "balance" }), legacyUsage).ring;
    assert.equal(balance.kind, "stat");
    assert.equal(balance.valueText, "$3.5");

    const included = action.getDisplayData(tile("key", { layout: "ring", metric: "included" }), creditUsage).ring;
    assert.equal(included.label, "Included");
    assert.equal(included.percent, 75);
});

test("missing API key returns an auth error without a request", async () => {
    const action = new OllamaProgressBars();
    const result = await action.fetchProviderUsage(tile("key", { apiKey: "" }));
    assert.deepEqual(result.error, { code: "AUTH", message: "Auth Required" });
});
