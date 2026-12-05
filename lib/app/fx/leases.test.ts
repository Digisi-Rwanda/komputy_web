// self-check: run `npx tsx lib/app/fx/leases.test.ts`
import assert from "node:assert";
import { leases, LEASE_TOTALS, leaseSchedule, rundown, draft, draftLiability, journalTotals, paymentsTotal, plan } from "./leases.ts";
const c = (n: number) => Math.round(n * 100);
const act = leases.filter((l) => l.active);
assert.equal(act.length, plan.active, "8 active");
assert.equal(c(act.reduce((a, l) => a + l.liability, 0)), c(LEASE_TOTALS.liability), "liabilities sum to total");
assert.equal(c(act.reduce((a, l) => a + l.rou, 0)), c(LEASE_TOTALS.rou), "ROU sums to total");
for (const l of act) {
  const s = leaseSchedule(l);
  s.forEach((r, i) => {
    assert.equal(c(r.opening) + c(r.interest) - c(r.payment), c(r.closing), `${l.code} ${r.period} rolls`);
    if (i) assert.equal(c(r.opening), c(s[i - 1].closing), `${l.code} ${r.period} chains`);
  });
  assert.equal(c(s.at(-1)!.closing), 0, `${l.code} closes at 0`);
  assert.equal(c(s.at(-1)!.rouClosing), 0, `${l.code} ROU fully depreciated`);
}
const p = leaseSchedule(leases.find((l) => l.code === "LSE-0087")!);
assert.equal(p.length, 60); assert.equal(p[0].interest, 1256.85); assert.equal(p[0].dep, 1973.95);
assert.equal(c(rundown()[0].liability), c(LEASE_TOTALS.liability), "rundown starts at total");
assert.equal(c(draftLiability(draft.override)), c(draft.lease.liability), "draft PV at override = 318,400");
assert.equal(c(journalTotals.dr), c(journalTotals.cr), "journal balanced");
assert.equal(paymentsTotal, 95490.5);
console.log("ok", p[0].payment, journalTotals.dr, draftLiability(draft.ibr), leases[0].liability, leases[0].rou);
