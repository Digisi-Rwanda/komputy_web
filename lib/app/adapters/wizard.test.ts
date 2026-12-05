// self-check: node --experimental-strip-types lib/app/adapters/wizard.test.ts
// Fixture: contracts/recorded/ecl.wizard.run.json = a real sample run (workers ecl/samples) after PD/LGD/EAD validation, trimmed.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fromSrvEad, fromSrvLgd, parseAmount, segmentsOf, toCompute, toDataset, toEad, toLgd, toPd, toWizard, type EadPreviewDto, type LgdPreviewDto, type SrvEadLoanDto, type SrvLgdLoanDto, type SrvLgdPageDto, type WizardRunDto } from "./wizard.ts";

const run: WizardRunDto = JSON.parse(readFileSync(new URL("../../../contracts/recorded/ecl.wizard.run.json", import.meta.url), "utf8")).data;
const w = toWizard(run);
assert.ok(w.ready, "all three datasets accepted");
assert.deepEqual([w.pd.phase, w.lgd.phase, w.ead.phase], ["accepted", "accepted", "accepted"]);
assert.equal(w.pd.files.length, 2, "PD spans two workbooks");
assert.equal(w.date, "", "blank reporting date = taken from the EAD file");
assert.ok(w.pd.counts.review > 0 && w.pd.counts.block === 0);
assert.ok(w.pd.checks.every((c) => c.code && c.title && c.body));

// phases: a fresh upload resets statuses → unchecked; an unaccepted warning → review; a running job → validating
const pdUps = run.inputs.filter((u) => u.kind === "PD");
assert.equal(toDataset({ ...run, inputs: [...run.inputs, { ...pdUps[0], id: "x", status: null }] }, "PD").phase, "unchecked");
assert.equal(toDataset({ ...run, inputs: run.inputs.map((u) => ({ ...u, warningsAccepted: false })) }, "LGD").phase, "review");
assert.equal(toDataset({ ...run, validation: run.validation.map((j) => ({ ...j, status: "running" })) }, "EAD").phase, "validating");
assert.equal(toDataset({ ...run, inputs: run.inputs.map((u) => ({ ...u, status: null })), validation: run.validation.map((j) => ({ ...j, status: "error", error: { detail: "boom" } })) }, "EAD").error, "boom");
assert.equal(toDataset({ ...run, inputs: [] }, "PD").phase, "empty");

// PD preview: matrix rows sum to 100%, powers are 3×3 stochastic, segments carry their loans
assert.equal(parseAmount("61.2M"), 61.2e6); assert.equal(parseAmount("0.00"), 0); assert.equal(parseAmount("1,234.5"), 1234.5);
const pdJob = run.validation.find((j) => j.scope === "pd")!;
const pd = toPd(pdJob.result!.pd_preview, w.pd.checks)!;
assert.deepEqual(pd.segments.map((s) => s.segment), ["Corporate", "Retail", "SME"]);
const cor = pd.segments[0];
for (const r of cor.matrix.rows) assert.ok(Math.abs(r.cells.reduce((a, c) => a + c[0], 0) - 100) < 1e-6 || r.cells.every((c) => c[0] === 0));
for (const row of cor.powers[0]) assert.ok(Math.abs(row.reduce((a, v) => a + v, 0) - 1) < 1e-9);
assert.equal(cor.termRows.length, 3 * cor.powers.length);
assert.ok(cor.loans.length > 0 && cor.loans.every((l) => l.segment === "Corporate"));
assert.ok(cor.cureReview, "EC-16 cure rate is under review in this sample");
assert.match(pd.period, /2025/);

// LGD preview: coverage split covers every loan
const lgdP = run.validation.find((j) => j.scope === "lgd")!.result!.preview as LgdPreviewDto;
const eadP = run.validation.find((j) => j.scope === "ead")!.result!.preview as EadPreviewDto;
const lgd = toLgd(lgdP, segmentsOf(pdJob.result!.pd_preview, eadP))!;
assert.equal(lgd.split.reduce((a, b) => a + b, 0), lgd.loans.length);
assert.equal(lgd.collateral.length, lgdP.parameters.length);
assert.ok(lgd.loans.every((l) => l.coverage >= 0 && l.coverage <= 1 && l.segment));
assert.equal(lgd.exceptions.length, lgdP.exceptions.length);

// EAD preview: totals from the server, schedules rebuilt from row detail, capped loans explained
const ead = toEad(eadP)!;
assert.equal(ead.reconciliation.length, 7);
assert.ok(ead.reconciliation.every((r) => r.passed));
assert.equal(ead.exceptionsTotal, Object.values(eadP.exceptionCounts).reduce((a, b) => a + b, 0));
assert.ok(ead.capped.length > 0 && ead.capped.every((c) => c.removed > 0));
for (const l of ead.loans) {
  const s = ead.schedules[l.id];
  assert.equal(s.length, l.rows, `${l.id} has one month per row`);
  assert.ok(Math.abs(s.reduce((a, m) => a + m.ecl, 0) - l.eclBeforeCap) < 0.01, `${l.id} Σ discounted ECL = ECL before cap`);
}

// compute: queued, running, failed, done
// real worker shape (RUN-0014 while computing): no pct, timestamps per stage
const prog = (s: string) => Object.fromEntries(["prepare", "pd", "lgd", "ead", "ecl", "reconcile"].map((k) => [k, { status: s, elapsed_ms: s === "complete" ? 1000 : null, started_at: s === "pending" ? null : "2026-12-05T08:29:48.168247+00:00", finished_at: null }]));
assert.equal(toCompute({ status: "computing", dbStatus: "queued", progress: prog("pending"), failure: null }).state, "queued");
const run1 = toCompute({ status: "computing", dbStatus: "pd_running", progress: { ...prog("pending"), prepare: prog("complete").prepare, pd: prog("running").pd }, failure: null });
assert.equal(run1.state, "running"); assert.equal(run1.engines.length, 6); assert.equal(run1.engines[1].status, "now"); assert.equal(run1.pct, 25);
const f = toCompute({ status: "failed", dbStatus: "failed", progress: { ...prog("pending"), pd: { status: "complete", pct: 100 } }, failure: { stage: "EAD", message: "Maturity before first payment", ref: "job_1", at: "2026-12-03T06:56:00Z", affectedLoans: 14 } });
assert.equal(f.state, "failed"); assert.equal(f.engines.find((e) => e.key === "ead")!.status, "error"); assert.equal(f.failure!.affectedLoans, 14);
assert.equal(toCompute({ status: "needs-review", dbStatus: "needs_review", progress: prog("complete"), failure: null }).pct, 100);
console.log("wizard adapter ok");

// N1/N2 server walks + N3 cancel (hand-written from ecl-results.dto LgdLoanPage/LgdLoan/EadLoan)
const rec = (f: string) => JSON.parse(readFileSync(new URL(`../../../contracts/recorded/${f}`, import.meta.url), "utf8")).data;
const page: SrvLgdPageDto = rec("ecl.run.lgd-loans.json");
assert.deepEqual(page.rows.map(fromSrvLgd).map((l) => l.cover), ["partial", "none"]);
const lg = fromSrvLgd(rec("ecl.run.lgd-loan.json") as SrvLgdLoanDto);
assert.equal(lg.allocated, 750000); assert.ok(Math.abs(lg.afterHaircut - 675000) < 1e-6); assert.equal(lg.discounted, 600000); assert.equal(lg.proportion, 0.5); assert.equal(lg.detailStored, true);
assert.equal(fromSrvLgd({ ...(rec("ecl.run.lgd-loan.json") as SrvLgdLoanDto), detailStored: false, collateral: [] }).detailStored, false);
const ea = fromSrvEad(rec("ecl.run.ead-loan.json") as SrvEadLoanDto);
assert.equal(ea.schedule.length, 2); assert.equal(ea.schedule[0].accrued, 15); assert.ok(Math.abs(ea.loan.eir - 0.18) < 1e-9); assert.equal(ea.schedule[1].opening, 500);
assert.ok(Math.abs(ea.schedule[1].cpd - 0.0199) < 1e-9);
const cx = toCompute({ status: "failed", dbStatus: "failed", progress: null, failure: { stage: "lgd", message: "Cancelled by A. Mugisha before the lgd stage.", ref: "EC-CANCEL", at: "2026-12-03T06:56:00Z", affectedLoans: 14 } });
assert.equal(cx.failure!.cancelled, true); assert.equal(f.failure!.cancelled, false);
console.log("wizard N1-N3 ok");
