// self-check: node --experimental-strip-types lib/app/adapters/module.test.ts
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fromWire, toCompare, toExport, toRun, toSetup, toThresholdsBody } from "./module.ts";
const rec = (f: string) => JSON.parse(readFileSync(new URL(`../../../contracts/recorded/${f}`, import.meta.url), "utf8")).data;
const near = (x: number, y: number) => assert(Math.abs(x - y) < 0.005, `${x} ≠ ${y}`);

const runs = rec("ecl.computed.json").map(toRun);
assert.ok(runs.length >= 2);
for (const r of runs) { assert.ok(!r.status.includes("-"), r.status); assert.equal(typeof r.sample, "boolean"); }
assert.ok(runs[0].coverage! > 1 && runs[0].coverage! < 100, "coverage is a percent");

const c = toCompare(rec("ecl.compare.json"));
near(c.opening + c.steps.reduce((t, s) => t + s.value, 0), c.closing); // movement ties opening → closing
assert.equal(c.migration.length, 4); assert.ok(c.migration.every((r) => r.length === 4));
assert.equal(c.migrationLabels.rows.at(-1), "New in B"); assert.equal(c.migrationLabels.cols.at(-1), "Derecognised");
assert.ok(c.movers.length <= 20); near(c.movers[0].delta, c.movers[0].eclB - c.movers[0].eclA);
near(c.segments.reduce((t, s) => t + s.b, 0), c.closing);

const exp = rec("ecl.reports.exports.json");
assert.ok("nextCursor" in exp);
const ex = (exp.items as Parameters<typeof toExport>[0][]).map(toExport);
for (const e of ex) assert.ok(["Report", "Bundle"].includes(e.kind));
const failed = ex.find((e) => e.status === "failed");
if (failed) assert.ok(failed.error && failed.run && failed.reportKind && !failed.fileId); // live data may have no failed export
for (const e of ex) assert.ok(e.size);
for (const k of rec("ecl.reports.kinds.json")) assert.ok(k.formats.includes(k.format) && k.description && k.size);

const s = toSetup(rec("ecl.setup.json"));
assert.ok(s.segments.length && s.collateral.length);
const s3 = s.thresholds.find((t) => t.key === "stage3ShareMax")!;
assert.equal(s3.value, "40");
const body = toThresholdsBody(s.thresholds, Object.fromEntries(s.thresholds.map((t) => [t.key, t.value])));
assert.equal(body.stage3ShareMax, "0.4"); assert.equal(body.minTransitions, 500);
assert.equal(fromWire("percent", "0.0200"), "2");
assert.equal(typeof s.thresholdsVersion.version, "number");
assert.ok(s.thresholdHistory.every((h) => h.version < s.thresholdsVersion.version));
if (s.thresholdHistory[0]) assert.ok(Number(s.thresholdHistory[0].values.stage3ShareMax) > 0 && Number(s.thresholdHistory[0].values.stage3ShareMax) <= 100); // shown as percent, not fraction
console.log("module adapter ok");
