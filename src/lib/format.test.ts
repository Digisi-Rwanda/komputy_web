import assert from "node:assert/strict";
import { test } from "node:test";
import { date, days, month } from "./format.ts";

test("dates read the same with or without a time, and never throw", () => {
  assert.equal(date("2025-03-31"), "31 Mar 2025");
  assert.equal(date("2025-03-31T00:00:00"), "31 Mar 2025"); // the value that crashed the new run wizard
  assert.equal(date("2025-03-31 00:00:00"), "31 Mar 2025");
  assert.equal(date("not a date"), "");
  assert.equal(month("2026-11"), "Nov 2026");
  assert.equal(days(1), "1 day");
  assert.equal(days(3), "3 days");
});

test("decimal strings format without float arithmetic", async () => {
  const { moneyFromDecimal: m, percentFromDecimal: p } = await import("./format.ts");
  assert.equal(m("1240"), "1,240.00");
  assert.equal(m("-1240.555"), "(1,240.56)");
  assert.equal(m("999.995"), "1,000.00");
  assert.equal(m("-0.001"), "0.00");
  assert.equal(m("12345678901234567890.01"), "12,345,678,901,234,567,890.01");
  assert.equal(m("abc"), "");
  assert.equal(p("0.0231"), "2.31 %");
  assert.equal(p("-0.5"), "-50.00 %");
});

test("decimal add/subtract is exact", async () => {
  const { addDecimal: add, subDecimal: sub } = await import("./format.ts");
  assert.equal(add("0.1", "0.2"), "0.300000");
  assert.equal(add("12846210.55", "-0.55", null), "12846210.000000");
  assert.equal(sub("5", "7.5"), "-2.500000");
  assert.equal(sub("0.000001", "0"), "0.000001");
});
