import assert from "node:assert/strict";
import { test } from "node:test";
import { linePath } from "./line-path.ts";

test("line path spans the box, max at the top", () => {
  assert.equal(linePath([1, 3, 2], 100, 40), "M0.0 40.0 L50.0 0.0 L100.0 20.0");
  assert.equal(linePath([5, 5], 10, 4), "M0.0 4.0 L10.0 4.0"); // flat series stays on the baseline, no NaN
  assert.equal(linePath([0, 1], 10, 30, 1), "M0.0 20.0 L10.0 10.0"); // pad keeps the line in the middle third
});
