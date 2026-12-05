// self-check: run `npx tsx lib/app/fixtures.test.ts`
import assert from "node:assert";
import { pdPowers, pdCumulative, pdTermRows, runs } from "./fixtures.ts";
for (const m of pdPowers) for (const r of m) assert(Math.abs(r[0] + r[1] + r[2] - 1) < 1e-9, "rows sum to 1");
for (const c of pdCumulative) c.forEach((v, i) => assert(i === 0 || v >= c[i - 1] - 1e-12, "cumulative S3 non-decreasing"));
assert.equal(pdTermRows().length, 897);
assert.equal(new Set(runs.map((r) => r.id)).size, runs.length, "unique run ids");
console.log("ok", pdCumulative.map((c) => (c[11] * 100).toFixed(1)), pdCumulative.map((c) => (c[59] * 100).toFixed(1)));
import { pdLoanRows, pdLoansTotal } from "./fixtures.ts";
assert.equal(pdLoanRows.length, pdLoansTotal);
assert.equal(pdLoanRows.filter((l) => l.flag === "EC-16").length, 10, "See 10 loans");
assert.equal(pdLoanRows.filter((l) => l.flag === "EC-17").length, 6, "See 6 loans");
