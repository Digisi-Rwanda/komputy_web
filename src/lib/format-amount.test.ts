import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAmount } from "./format-amount.ts";

test("amount keeps currency, grouping and fixed decimals", () => {
  assert.equal(formatAmount(4218560, "USD"), "USD 4,218,560");
  assert.equal(formatAmount(1912.4, "USD", 2), "USD 1,912.40");
  assert.equal(formatAmount(-38200.456, "", 1), "-38,200.5");
  assert.equal(formatAmount(0, "RWF"), "RWF 0");
});
