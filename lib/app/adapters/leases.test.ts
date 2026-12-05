// self-check: node --experimental-strip-types lib/app/adapters/leases.test.ts
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { composeOverview, currentPeriod, dateLabel, fromDashboard, toClose, pct, pctToRatio, registerCsv, toDetail, toLease, toRegister, toRows } from "./leases.ts";
const rec = (f: string) => JSON.parse(readFileSync(new URL(`../../../contracts/recorded/${f}`, import.meta.url), "utf8")).data;

const reg = rec("leases.register.json");
const v = toRegister(reg);
assert.equal(v.leases.length, reg.items.length);
assert.equal(v.totalLiability, Number(reg.totalLiability), "total comes from the server, not re-summed");
const draft = v.leases.find((l) => l.status === "draft")!;
assert.equal(draft.liability, null, "a draft without a calculation shows no liability"); assert.equal(draft.start, "-");
assert.ok(v.leases.every((l) => l.status !== ("submitted" as never)), "submitted maps to pending");
assert.equal(v.leases.filter((l) => l.active).length, reg.counts.active, "active = approved/modified/expiring, matches server count");
assert.equal(toLease(reg.items[0]).id, reg.items[0].id, "routes use the server id");
assert.ok(registerCsv(reg.items).split("\n").length === reg.items.length + 1);
assert.ok(registerCsv([{ ...reg.items[0], name: 'Floor "4", east' }]).includes('"Floor ""4"", east"'), "csv escapes quotes and commas");

const d = toDetail(rec("leases.lease.json"));
const rawLease = rec("leases.lease.json");
assert.equal(d.code, rawLease.code); assert.ok(d.rate != null && d.rate > 0 && d.rate < 100, "rate shown as percent"); assert.match(d.start, /^\d{1,2} \w{3} \d{4}$/); assert.ok((d.liability ?? 0) > 0);
assert.ok(d.versions.length >= 1);
if (rawLease.versions.some((v: { decidedBy: string | null }) => v.decidedBy)) assert.ok(d.approvedBy && !/^u_/.test(d.approvedBy), "decidedBy carries the name");

assert.equal(toRows([]).length, 0, "empty schedule");
const rows = toRows([{ month: "2027-01", liabOpening: "100.00", interest: "1.00", payments: "10.00", liabClosing: "91.00", depreciation: "2.00", rouOpening: "100.00", rouClosing: "98.00" }]);
assert.equal(rows[0].period, "Jan 2027"); assert.equal(Math.round((rows[0].opening + rows[0].interest - rows[0].payment) * 100), Math.round(rows[0].closing * 100));

assert.equal(currentPeriod(rec("leases.close.periods.json")), "2026-10", "first unlocked period");
const o = composeOverview(undefined, undefined, "2026-10", rec("leases.inbox.json"));
assert.equal(o.inbox!.waiting, 3); assert.equal(o.liability, null); assert.equal(o.rundown.length, 0);

const dash = rec("leases.dashboard.json"), ov = fromDashboard(dash);
assert.equal(ov.liability, Number(dash.totals.liability)); assert.equal(ov.limit, 100); assert.equal(ov.rundown.length, dash.rundown.length); assert.equal(ov.inbox!.waiting, 3);
const cl = rec("leases.close.json");
assert.equal(toClose(cl).paymentsTotal, 3700.3, "payments total comes from the server"); assert.equal(toClose(cl).unresolved, 1);

assert.equal(pctToRatio("9.5"), "0.095"); assert.equal(pctToRatio("10"), "0.10"); assert.equal(pct("0.095"), 9.5);
assert.equal(dateLabel("2026-10"), "Oct 2026"); assert.equal(dateLabel(null), "-");
console.log("leases adapter ok");
