import assert from "node:assert/strict";
import { test } from "node:test";
import { pctToRatio } from "./pct.ts";

test("pctToRatio shifts the decimal point as text", () => {
  assert.equal(pctToRatio("9.5"), "0.095");
  assert.equal(pctToRatio("25"), "0.25");
  assert.equal(pctToRatio("100"), "1.00");
  assert.equal(pctToRatio("0.07"), "0.0007");
  assert.equal(pctToRatio(".5"), "0.005");
});
