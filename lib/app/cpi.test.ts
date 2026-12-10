// Self-check: node --experimental-strip-types lib/app/cpi.test.ts
import assert from "node:assert";
import type { CpiLease } from "./adapters/leases.ts";
import { byIndex, byPct, change, proposed, rentOn } from "./cpi.ts";

const lease = (o: Partial<CpiLease> = {}): CpiLease => ({
  id: "a", code: "L-0001", name: "HQ", counterparty: "Kivu", rev: 1, currency: "RWF", frequency: "monthly", steps: [], baseAmount: "1000", endDate: "2030-12-31",
  linked: true, indexName: "Rwanda CPI", indexBase: "120", baseRent: "1000", lastUpdate: null, pending: false, ...o,
});
assert.equal(rentOn(lease({ steps: [{ from: "2027-01-01", amount: "1050" }] }), "2026-12-31"), "1000");
assert.equal(rentOn(lease({ steps: [{ from: "2027-01-01", amount: "1050" }] }), "2027-01-01"), "1050");
assert.equal(byIndex("1000", "120", "126"), "1050.00");
assert.equal(byPct("1000", "4.7"), "1047.00");
assert.equal(byPct("1000", ""), null);
// index value known for the lease's index: from the base rent, even after earlier updates
assert.equal(proposed(lease({ steps: [{ from: "2027-01-01", amount: "1050" }] }), "2028-01-01", { "Rwanda CPI": "132" }, "3"), "1100.00");
// no base recorded, or another index: the percentage from today's rent
assert.equal(proposed(lease({ indexBase: null }), "2028-01-01", { "Rwanda CPI": "132" }, "3"), "1030.00");
assert.equal(proposed(lease({ linked: false, indexName: null }), "2028-01-01", {}, ""), null);
assert.equal(change("1000", "1047.00"), "4.7%");
console.log("cpi ok");
