import test, { after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { rollup } from "rollup";
import ts from "typescript";

// Exercise every action's real presentation path; only hardware and provider I/O are stubbed.
const io = { requests: 0 };
globalThis.__quotaTestIO = io;
after(() => { delete globalThis.__quotaTestIO; });
const modules = {
    ProgressBarRenderer: "ui/progress-bar-renderer",
    ProgressBars: "actions/progress-bars",
    CodexProgressBars: "actions/codex-progress-bars",
    CodeRabbitProgressBars: "actions/coderabbit-progress-bars",
    GeminiCliProgressBars: "actions/gemini-cli-progress-bars",
    AntigravityProgressBars: "actions/antigravity-progress-bars",
    MiniMaxProgressBars: "actions/minimax-progress-bars",
    OllamaProgressBars: "actions/ollama-progress-bars",
    OpenCodeProgressBars: "actions/opencode-progress-bars",
    OpenRouterProgressBars: "actions/openrouter-progress-bars",
    CodexBarProgressBars: "actions/codexbar-progress-bars"
};
const bundle = await rollup({
    input: "\0entry",
    onwarn(warning, warn) {
        if (warning.code !== "THIS_IS_UNDEFINED") warn(warning);
    },
    plugins: [{
        name: "test-runtime",
        resolveId(source, importer) {
            if (source === "\0entry") return source;
            if (source === "@elgato/streamdeck") return "\0sdk";
            if (source.endsWith("/services/limits-manager")) return "\0manager";
            if (source === "@lenadweb/ai-limits") return { id: import.meta.resolve(source), external: true };
            if (source.startsWith("node:")) return { id: source, external: true };
            if (source.startsWith(".")) return path.resolve(path.dirname(importer), source) + ".ts";
        },
        load(id) {
            if (id === "\0entry") return Object.entries(modules).map(([name, file]) =>
                `export { ${name} } from ${JSON.stringify(path.resolve("src", file + ".ts"))};`
            ).join("\n");
            if (id === "\0sdk") return `
                export class SingletonAction {}
                export const action = () => (target) => target;
                export default {
                    ui: {}, logger: { info() {}, error() {} },
                    settings: { getGlobalSettings: async () => ({ codexBarPort: 8080, codexBarAutoStart: false }) }
                };`;
            if (id === "\0manager") return `
                export const streamDeckLogger = {};
                export class LimitsManager {
                    static getInstance() { return { getClient: () => ({ fetchUsage() {
                        globalThis.__quotaTestIO.requests++;
                        throw new Error("unexpected provider request");
                    } }) }; }
                }`;
        },
        transform(source, id) {
            if (id.endsWith(".ts")) return ts.transpileModule(source, { compilerOptions: {
                target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext
            }}).outputText;
        }
    }]
});
const { output } = await bundle.generate({ format: "esm" });
await bundle.close();
const api = await import("data:text/javascript;base64," + Buffer.from(output[0].code).toString("base64"));
const renderer = new api.ProgressBarRenderer();
const gauge = { kind: "gauge", label: "Week", percent: 62, caption: "2d 3h" };
const remaining = { quotaDisplay: "remaining" };
const shapes = (svg, ignoreRotation = false) => [...svg.matchAll(/<(?:rect|circle)\b[^>]+>/g)].map(m => {
    const shape = m[0].replace(/(?:fill|stroke)="[^"]*"/g, "");
    return ignoreRotation ? shape.replace(/ transform="[^"]*"/g, "") : shape;
});

for (const [width, height] of [[144, 144], [200, 100]]) {
    for (const layout of ["ring", "bars"]) {
        const render = (slot, opts = {}) => layout === "ring"
            ? renderer.renderRing(slot, "claude", width, height, opts)
            : renderer.renderSlots([slot], "claude", width, height, opts);
        for (const [used, left] of [[0, 100], [25, 75], [62, 38], [100, 0]]) {
            test(`${layout} ${width}x${height}: ${used}% used becomes ${left}% left`, () => {
                const slot = { ...gauge, percent: used };
                const svg = render(slot, remaining);
                assert.match(svg, new RegExp(`>${left}% left</text>`));
                assert.match(svg, />2d 3h<\/text>/);
                // Fill length agrees with the number; Remaining rings rotate the arc.
                assert.deepEqual(shapes(svg, layout === "ring"), shapes(render({ ...slot, percent: left }), layout === "ring"));
                const original = render(slot);
                assert.equal(original, render(slot, { quotaDisplay: "used" }));
                for (const invalid of ["invalid", null, "", 42]) {
                    assert.equal(original, render(slot, { quotaDisplay: invalid }));
                }
                assert.equal(slot.percent, used);
            });
        }
        test(`${layout} ${width}x${height}: severity survives inversion and exhaustion`, () => {
            for (const [used, color] of [[70, "#E5825B"], [71, "#E5A12E"], [88, "#E5A12E"], [89, "#F2564F"], [100, "#F2564F"]]) {
                const svg = render({ ...gauge, percent: used }, remaining);
                assert.match(svg, new RegExp(`fill="${color}"[^>]*>${100 - used}% left</text>`));
            }
        });
        test(`${layout} ${width}x${height}: unknown data never implies free quota`, () => {
            for (const percent of [undefined, null, NaN, Infinity, -Infinity, "25"]) {
                const svg = render({ ...gauge, percent }, remaining);
                assert.match(svg, />—<\/text>/);
                assert.doesNotMatch(svg, /% left/);
                assert.deepEqual(shapes(svg), shapes(render({ ...gauge, percent: 0 })));
            }
        });
        test(`${layout} ${width}x${height}: rounding, clamping and explicit percentage text`, () => {
            for (const [percent, left] of [[-5, 100], [105, 0], [25.4, 75], [25.6, 74]]) {
                const svg = render({ ...gauge, percent, valueText: `${percent}%` }, remaining);
                assert.match(svg, new RegExp(`>${left}% left</text>`));
            }
        });
        test(`${layout} ${width}x${height}: stats and non-quota gauges remain identical`, () => {
            for (const slot of [
                { kind: "stat", label: "Balance", valueText: "$12.50" },
                { kind: "stat", label: "Credits", valueText: "∞" },
                { kind: "stat", label: "Resets", valueText: "2" },
                { kind: "stat", label: "Missing", valueText: "—", muted: true },
                { ...gauge, label: "Status", quota: false }
            ]) assert.equal(render(slot), render(slot, remaining));
        });
    }
}

// SVG circles start at 3 o'clock; -90 degrees anchors an arc at 12 o'clock.
for (const [width, height] of [[144, 144], [200, 100]]) {
    for (const size of ["compact", "default", "large", "xlarge"]) {
        test(`Remaining ring empties clockwise at ${width}x${height}, ${size}`, () => {
            for (const showName of [true, false]) {
                for (const [used, angle] of [[0, -90], [1, -86.4], [25, 0], [50, 90], [62, 133.2], [75, 180], [92, 241.2], [99, 266.4], [100, 270]]) {
                    const slot = { ...gauge, percent: used };
                    const svg = renderer.renderRing(slot, "codex", width, height, { ...remaining, size, showName });
                    const arc = svg.match(/<circle[^>]*stroke-dasharray="([\d.]+) ([\d.]+)"[^>]*transform="rotate\(([-\d.]+) [^)]*\)"/);
                    if (used === 100) {
                        assert.equal(arc, null, "exhausted quota has no colored arc");
                        assert.match(svg, /fill="#F2564F"[^>]*>0% left<\/text>/);
                        continue;
                    }
                    assert.ok(arc, "available quota has a colored arc");
                    assert.equal(Number(arc[3]), angle, `${used}% consumed advances the start clockwise`);
                    const extent = Number(arc[1]) / Number(arc[2]) * 360;
                    assert.ok(Math.abs(Number(arc[3]) + extent - 270) < 0.02, "remaining arc always ends at 12 o'clock");
                    if (used > 0) {
                        const usedSvg = renderer.renderRing(slot, "codex", width, height, { size, showName });
                        const usedArc = usedSvg.match(/stroke-dasharray="([\d.]+) ([\d.]+)"[^>]*transform="rotate\(([-\d.]+) /);
                        assert.equal(Number(usedArc[3]), -90, "Used stays anchored at the top");
                        const usedEnd = Number(usedArc[3]) + Number(usedArc[1]) / Number(usedArc[2]) * 360;
                        assert.ok(Math.abs(usedEnd - angle) < 0.02, "Used and Remaining share the moving boundary");
                    }
                }
            }
        });
    }
}

const window = { usagePercent: 62, resetTime: null };
const usage = {
    overallUsagePercent: 62, overallResetTime: null,
    perModel: {
        five_hour: window, seven_day: window,
        primary_window: { ...window, windowSeconds: 18000 },
        secondary_window: { ...window, windowSeconds: 604800 },
        general: window, weekly_interval: window,
        go_rolling: window, go_weekly: window,
        "gemini-weekly": { ...window, displayName: "Gemini Models" }
    }
};
const codexbarUsage = { payload: { provider: "claude", usage: {
    primary: { usedPercent: 62 }, secondary: { usedPercent: 25 }, tertiary: { usedPercent: 75 },
    extraRateWindows: [{ id: "model", title: "Model", window: { usedPercent: 62 }, usageKnown: true }]
} } };
const coderabbitUsage = {
    overallUsagePercent: 62, overallResetTime: null,
    perModel: { included_reviews: { ...window, remainingAmount: 4, limitAmount: 10 } }
};
const providers = [
    ["ProgressBars", usage], ["CodexProgressBars", usage], ["CodeRabbitProgressBars", coderabbitUsage],
    ["GeminiCliProgressBars", usage],
    ["AntigravityProgressBars", usage], ["MiniMaxProgressBars", usage], ["OllamaProgressBars", usage],
    ["OpenCodeProgressBars", usage],
    ["OpenRouterProgressBars", usage], ["CodexBarProgressBars", codexbarUsage]
];
function tile(id, settings = {}, controller = "Keypad") {
    const images = [], feedback = [];
    return {
        action: {
            id, setImage: async value => images.push(Buffer.from(value.split(",")[1], "base64").toString()),
            setFeedback: async value => feedback.push(Buffer.from(value.full_view.split(",")[1], "base64").toString())
        },
        payload: { settings, controller }, images, feedback
    };
}
function prepare(name) {
    const action = new api[name]();
    if (name === "OpenRouterProgressBars") action.details.set("", { limit: { usagePercent: 62 }, spend: { monthly: 12.5 } });
    return action;
}
for (const [name, result] of providers) {
    for (const layout of ["ring", "bars"]) {
        test(`${name}: ${layout} toggles independently on cached keys and dials`, async () => {
            const action = prepare(name);
            if (name === "CodexBarProgressBars") await action.getServerConfig({});
            action.fetchProviderUsage = async () => { io.requests++; throw new Error("unexpected refresh"); };
            const before = structuredClone(result);
            const used = tile("used", { layout });
            const left = tile("left", { layout, quotaDisplay: "remaining" }, "Encoder");
            for (const ev of [used, left]) action.track(ev, ev.payload.controller);
            action.usage.set(action.fetchKey(used.payload.settings), { result, fetchedAt: Date.now() });
            await action.drawAll(action.fetchKey(used.payload.settings), result);
            assert.match(used.images.at(-1), />62%<\/text>/);
            assert.match(left.images.at(-1), />38% left<\/text>/);
            assert.match(left.feedback.at(-1), />38% left<\/text>/);
            left.payload.settings.quotaDisplay = "used";
            await action.onDidReceiveSettings(left);
            assert.match(left.images.at(-1), />62%<\/text>/);
            assert.equal(used.images.length, 1);
            assert.equal(io.requests, 0);
            assert.deepEqual(result, before);
        });
    }
}

test("null native quota buckets remain unknown until presentation", () => {
    const empty = { overallUsagePercent: null, overallResetTime: null, perModel: Object.fromEntries(
        Object.keys(usage.perModel).map(key => [key, { ...usage.perModel[key], usagePercent: null }])
    ) };
    for (const [name] of providers.filter(([name]) => name !== "CodexBarProgressBars" && name !== "OpenRouterProgressBars")) {
        const action = prepare(name);
        const slot = action.getDisplayData(tile("key", { layout: "ring", quotaDisplay: "remaining" }), empty).ring;
        const svg = renderer.renderRing(slot, "claude", 144, 144, remaining);
        assert.match(svg, />—<\/text>/, name);
        assert.doesNotMatch(svg, /100% left/, name);
    }
});

test("mixed OpenRouter budget/spend and Codex quota/credits only invert allowance", async () => {
    const openrouter = tile("router", { quotaDisplay: "remaining" });
    await prepare("OpenRouterProgressBars").draw(openrouter, usage);
    assert.match(openrouter.images[0], />38% left<\/text>/);
    assert.match(openrouter.images[0], />\$12.5<\/text>/);
    const codex = tile("codex", { quotaDisplay: "remaining", bottomMetric: "credits" });
    await prepare("CodexProgressBars").draw(codex, { ...usage, credits: { hasCredits: true, balance: "$5" } });
    assert.match(codex.images[0], />38% left<\/text>/);
    assert.match(codex.images[0], />\$5<\/text>/);
});

test("OpenCode most-consumed budget and Overall stay selected in Remaining mode", () => {
    const action = prepare("OpenCodeProgressBars");
    const budgets = { overallUsagePercent: 90, perModel: {
        budget_small: { usagePercent: 25, displayName: "Small Budget ($20)" },
        budget_large: { usagePercent: 90, displayName: "Large Budget ($50)" }
    } };
    const slots = action.getDisplayData(tile("key", remaining), budgets).slots;
    assert.equal(slots[0].percent, 90);
    assert.equal(slots[1].label, "Large");
    assert.equal(slots[1].percent, 90);
    assert.match(renderer.renderSlots(slots, "opencode", 144, 144, remaining), />10% left<\/text>/);
});

test("CodexBar primary, secondary, tertiary and named extra quotas support Remaining", async () => {
    const action = prepare("CodexBarProgressBars");
    for (const [metric, left] of [["primary", 38], ["secondary", 75], ["tertiary", 25], ["extra:model", 38]]) {
        const ev = tile(metric, { ...remaining, layout: "ring", metric });
        await action.draw(ev, codexbarUsage);
        assert.match(ev.images[0], new RegExp(`>${left}% left</text>`));
    }
    const unknown = tile("unknown", { ...remaining, layout: "ring" });
    await action.draw(unknown, { payload: { provider: "claude", usage: { primary: { usedPercent: null } } } });
    assert.match(unknown.images[0], />—<\/text>/);
});

test("CodexBar balance-only, details, status and synthetic placeholders are not inverted", async () => {
    const action = prepare("CodexBarProgressBars");
    for (const payload of [
        { provider: "deepseek", usage: { primary: { usedPercent: 0, resetDescription: "$12.50 (available)" } } },
        { provider: "azureopenai", usage: { primary: { usedPercent: 0, resetDescription: "Connected" } } },
        { provider: "claude", usage: { primary: { usedPercent: 0, isSyntheticPlaceholder: true } } }
    ]) {
        const used = tile("used", { layout: "ring" });
        const left = tile("left", { layout: "ring", ...remaining });
        await action.draw(used, { payload });
        await action.draw(left, { payload });
        assert.equal(used.images[0], left.images[0]);
    }
    const payload = { provider: "claude", usage: { details: [{ title: "Pace", rows: [{ label: "Rate", value: "62%" }] }] } };
    const slot = action.metricSlot("detail:Pace:Rate", { payload });
    assert.equal(slot.kind, "stat");
    assert.equal(renderer.renderRing(slot), renderer.renderRing(slot, "claude", 144, 144, remaining));
});

// The inspectors have independent websocket state, just as distinct placed tiles do.
function inspector(html, settings) {
    const elements = new Map();
    for (const match of html.matchAll(/id="([^"]+)"/g)) {
        const listeners = {};
        elements.set(match[1], {
            value: "", checked: false, options: [], style: {}, classList: { toggle() {}, add() {}, remove() {} },
            addEventListener(event, fn) { listeners[event] = fn; }, dispatch(event) { listeners[event]?.(); },
            appendChild(option) { this.options.push(option); }, remove(i) { this.options.splice(i, 1); },
            querySelectorAll() { return []; }
        });
    }
    let ready, socket;
    const sent = [];
    const context = {
        document: {
            getElementById: id => elements.get(id), createElement: () => ({ dataset: {} }),
            querySelectorAll: () => [], querySelector: () => null,
            addEventListener: (event, fn) => { if (event === "DOMContentLoaded") ready = fn; }
        },
        WebSocket: class { constructor() { socket = this; } send(message) { sent.push(JSON.parse(message)); } },
        Option: class { constructor(text, value) { this.text = text; this.value = value; this.dataset = {}; } },
        setTimeout: () => 1, clearTimeout() {}
    };
    runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], context);
    ready();
    context.connectElgatoStreamDeckSocket(1234, "key", "register", "{}", JSON.stringify({ payload: { settings } }));
    socket.onopen();
    return { elements, sent };
}
for (const provider of ["claude", "codex", "coderabbit", "codexbar", "gemini", "antigravity", "minimax", "ollama", "opencode", "openrouter"]) {
    test(`${provider}: inspector defaults, persists and reloads per-tile quota choice`, async () => {
        const html = await readFile(new URL(`../com.len.limits.sdPlugin/ui/${provider}-settings.html`, import.meta.url), "utf8");
        for (const quotaDisplay of [undefined, "used", "remaining", "invalid"]) {
            const pi = inspector(html, { quotaDisplay, size: "large", customSetting: "retain" });
            const expected = quotaDisplay === "remaining" ? "remaining" : "used";
            assert.equal(pi.elements.get("quotaDisplay").value, expected);
            pi.elements.get("quotaDisplay").value = "remaining";
            pi.elements.get("quotaDisplay").dispatch("change");
            const saved = pi.sent.findLast(message => message.event === "setSettings").payload;
            assert.equal(saved.quotaDisplay, "remaining");
            assert.equal(saved.size, "large");
            assert.equal(saved.customSetting, "retain");
            assert.equal(inspector(html, saved).elements.get("quotaDisplay").value, "remaining");
            pi.elements.get("quotaDisplay").value = "used";
            pi.elements.get("quotaDisplay").dispatch("change");
            assert.equal(pi.sent.findLast(message => message.event === "setSettings").payload.quotaDisplay, "used");
        }
    });
}

test("coderabbit: repository path persists and reloads", async () => {
    const html = await readFile(new URL("../com.len.limits.sdPlugin/ui/coderabbit-settings.html", import.meta.url), "utf8");
    const pi = inspector(html, { repositoryPath: "" });
    pi.elements.get("repositoryPath").value = "/path/to/project";
    pi.elements.get("repositoryPath").dispatch("input");
    const saved = pi.sent.findLast(message => message.event === "setSettings").payload;
    assert.equal(saved.repositoryPath, "/path/to/project");
    assert.equal(inspector(html, saved).elements.get("repositoryPath").value, "/path/to/project");
});

test("all size presets preserve full Remaining values and reset captions", () => {
    for (const size of ["compact", "default", "large", "xlarge"]) {
        for (const [width, height] of [[144, 144], [200, 100]]) {
            for (const showName of [true, false]) {
                for (const percent of [0, 62, 100]) {
                    const slot = { ...gauge, label: "Claude / GPT", percent };
                    const opts = { ...remaining, size, showName };
                    const expected = new RegExp(`>${100 - percent}% left</text>`);
                    for (const svg of [renderer.renderRing(slot, "antigravity", width, height, opts),
                        renderer.renderSlots([slot, slot], "antigravity", width, height, opts)]) {
                        assert.match(svg, expected);
                        assert.match(svg, />2d 3h<\/text>/);
                        assert.doesNotMatch(svg, /NaN|Infinity/);
                    }
                }
            }
        }
    }
});

test("loading, messages and provider errors are unchanged by quota preference", () => {
    for (const [width, height] of [[144, 144], [200, 100]]) {
        for (const render of [
            opts => renderer.renderPlaceholder("claude", width, height, opts),
            opts => renderer.renderMessage(["No data"], "claude", width, height, opts),
            opts => renderer.renderError("Auth Required", "claude", width, height, opts)
        ]) assert.equal(render({}), render(remaining));
    }
});
