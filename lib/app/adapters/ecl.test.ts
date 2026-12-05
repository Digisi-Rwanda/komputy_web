// self-check: node --experimental-strip-types lib/app/adapters/ecl.test.ts
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { dateLabel, isCancelled, toDashboard, toTrend, toRunList, toSetupChecklist, toStatus, wizardHref } from "./ecl.ts";
import { toException, toExceptionCounts, toLoan, toLoanDetail, toMethodology, toOutput, toPdHistoryRows, toPdMatrix, toRecon, toReview, toRunDetail, toSummary } from "./run.ts";
const rec = (f: string) => JSON.parse(readFileSync(new URL(`../../../contracts/recorded/${f}`, import.meta.url), "utf8")).data;
const cents = (v: number) => Math.round(v * 100);

// dashboard: stages and segments reconcile to the server total (to the cent)
const dd = rec("ecl.dashboard.json");
const d = toDashboard(dd)!;
assert.equal(d.latest.ref, dd.latest.ref);
assert.equal(d.latest.totalEcl, Number(dd.latest.totalEcl));
assert.equal(cents(d.latest.stages.reduce((a, s) => a + s.ecl, 0)), cents(d.latest.totalEcl!), "stages sum to total");
assert.equal(cents(d.segments.reduce((a, s) => a + s.ecl, 0)), cents(d.latest.totalEcl!), "segments sum to total");
assert.equal(d.movement.filter((m) => m.total).length >= 1, true);
assert.equal(toDashboard({ ...dd, latest: null }), null, "no runs → empty state");
assert.ok(d.insights.length > 0 && d.insights.every((i) => !/RUN-0143/.test(i.text)));

// runs list
const rl = toRunList(rec("ecl.runs.json"));
assert.ok(rl.runs.length > 0 && rl.runs.every((r) => /^RUN-\d{4}$/.test(r.ref) && r.id.length === 26));
assert.ok(rl.runs.filter((r) => r.totalEcl == null).every((r) => r.loans == null), "uncomputed runs have no loans figure");
assert.equal(toStatus("needs-review"), "needs_review"); assert.equal(toStatus("ready"), "draft");
const failed = rl.runs.find((r) => r.failure);
if (failed) assert.match(wizardHref(failed), /^\/ecl\/runs\/new\/(pd|lgd|ead)\?run=/);
assert.equal(dateLabel("2026-09-30"), "30 Sep 2026");

// setup checklist
const sc = toSetupChecklist(rec("ecl.setup.json"), rec("ecl.setup.defaults.json"));
assert.equal(sc.length, 4);

// run detail + summary
const rd = toRunDetail(rec("ecl.run.detail.json"));
assert.ok(rd.inputs.length > 0);
const s = toSummary(rec("ecl.run.summary.json"));
const sd = rec("ecl.run.summary.json");
// seeded RUN-0009 segments sum 1 cent above totalEcl (seed rounding, reported as a server gap)
assert.ok(Math.abs(cents(s.segments.reduce((a, x) => a + x.ecl, 0)) - cents(Number(sd.totalEcl))) <= 1, "summary segments sum to run total");
assert.ok(s.segments.every((x) => x.slug && !/\s/.test(x.slug)));

// loans, loan, exceptions
const lp = rec("ecl.run.loans.json");
const loans = lp.rows.map(toLoan);
assert.equal(loans[0].ecl, Number(lp.rows[0].ecl));
const ld = toLoanDetail(rec("ecl.run.loan.json"));
assert.equal(ld.rundown.length, rec("ecl.run.loan.json").rundown.length); assert.match(ld.rundown[0].month, /^M\d{2}$/);
const ex = rec("ecl.run.exceptions.json");
assert.equal(ex.rows.map(toException).length, ex.rows.length);
assert.deepEqual(toExceptionCounts({ "ECL cap": 2, "Input validation": 35 }), { input_validation: 35, ecl_cap: 2, pd_match: 0, reconciliation: 0 });
assert.equal(toException({ id: "1", category: "ECL cap", dataset: "ECL", loan: "", customer: "", rule: "ECL", detail: "", impact: "", value: "", amount: "1.5" }).loan, null);

// review
const rv = toReview(rec("ecl.run.review.json"));
assert.equal(rv.submitted, true); assert.equal(typeof rv.canSignOff, "boolean");
assert.equal(toReview({ ...rec("ecl.run.review.json"), events: [] }).submitted, false);

// audit tabs
const m = toMethodology(rec("ecl.run.methodology.json"));
assert.ok(m.thresholds.length > 0 && m.haircuts.length > 0);
assert.ok(rec("ecl.run.outputs.json").map(toOutput).every((o: { name: string }) => o.name));
const rc = toRecon(rec("ecl.run.reconciliation.json"));
assert.ok(rc.length > 0 && rc.every((c) => c.status === "pass"));
assert.ok(rc.some((c) => c.detail.length > 0)); // server C1 rows (or expected/actual/difference) reach the detail list
const ph = rec("ecl.run.pd-history.json"); assert.equal(toPdHistoryRows(ph).length, ph.rows.length); assert.equal(toPdHistoryRows(ph)[1].to, "Offbooks");
const tr = toTrend(rec("ecl.trend.json")); assert.equal(tr.length, rec("ecl.trend.json").length);
assert.equal(isCancelled({ stage: "lgd", message: "Cancelled by Ann before the lgd stage.", ref: "x", at: null, affectedLoans: null }), true);
assert.equal(isCancelled({ stage: "pd", message: "Engine error", ref: null, at: null, affectedLoans: 3 }), false);
assert.deepEqual(toRecon(null), []);
const pm = toPdMatrix(rec("ecl.run.pd-matrix.json"));
pm.cells.forEach((row) => assert.ok(Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 1e-6, "matrix rows sum to 1"));
console.log("ecl + run adapters ok");
// C1 shape (name + rows) and C2 rundown
const c1 = toRecon([{ name: "Loan count", passed: false, expected: null, actual: null, difference: null, detail: null, formula: "a = b", rows: [["Input rows", "10"]] }]);
assert.equal(c1[0].title, "Loan count"); assert.equal(c1[0].status, "block"); assert.deepEqual(c1[0].detail, [["Input rows", "10"]]);
const c2 = toLoanDetail({ ...rec("ecl.run.loan.json"), stage: 2, rundown: [{ m: 1, date: "2026-10-31", ead: "100", pd: "0.01", lgd: "0.5", df: "0.99", ecl: "0.495" }, { m: 2, date: "2026-11-30", ead: "90", pd: "0.02", lgd: "0.5", df: "0.98", ecl: "0.882" }] });
assert.equal(c2.rundown.length, 2); assert.equal(c2.rundown[1].month, "M02"); assert.ok(Math.abs(c2.pd! - 0.03) < 1e-12);
console.log("C1/C2 shapes ok");
