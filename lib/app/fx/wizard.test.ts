// self-check: run `npx tsx lib/app/fx/wizard.test.ts`
import assert from "node:assert";
import { loans, loanEcl, loanEclBeforeCap, capped, lgdSplit, customers, ECL_TOTAL, ECL_BEFORE_CAP, TOTAL_OUTSTANDING, exceptionsTotal } from "./wizard.ts";
const cents = (v: number) => Math.round(v * 100);
assert.equal(loans.length, 60);
assert.equal(customers, 41);
assert.deepEqual(lgdSplit, [22, 18, 20]);
assert.equal(new Set(loans.map((l) => l.id)).size, 60, "unique loan ids");
assert.equal(cents(loans.reduce((s, l) => s + l.outstanding, 0)), cents(TOTAL_OUTSTANDING), "outstanding");
assert.equal(cents(loans.reduce((s, l) => s + l.discounted, 0)), cents(37.38e6), "discounted collateral");
assert.equal(cents(loans.reduce((s, l) => s + loanEclBeforeCap(l.id), 0)), cents(ECL_BEFORE_CAP), "ECL before cap");
assert.equal(cents(loans.reduce((s, l) => s + loanEcl(l.id), 0)), cents(ECL_TOTAL), "ECL after cap");
assert.equal(capped.length, 2);
assert.equal(exceptionsTotal, 37);
for (const l of loans) assert(l.coverage >= 0 && l.coverage <= 1 && loanEcl(l.id) >= 0, l.id);
console.log("ok", capped.map((c) => [c.loan.id, c.before, c.removed]), loans.filter((l) => l.stage === 3).map((l) => [l.id, loanEcl(l.id)]), loans.filter(l=>l.stage===2).length);
