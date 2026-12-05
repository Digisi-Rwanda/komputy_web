// Self-check: node --experimental-strip-types lib/api/index.test.ts
import assert from "node:assert";
import { safeNext } from "./index.ts";
assert.equal(safeNext("/ecl"), "/ecl");
assert.equal(safeNext("//evil.com"), "/hub");
assert.equal(safeNext("https://evil.com"), "/hub");
assert.equal(safeNext("/\\evil.com"), "/hub");
assert.equal(safeNext(null, "/x"), "/x");
console.log("safeNext ok");
