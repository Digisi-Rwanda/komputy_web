import assert from "node:assert/strict";
import { IDLE_MS, secondsLeft } from "./idle.ts";

assert.equal(secondsLeft(0, 0), null);
assert.equal(secondsLeft(0, IDLE_MS - 60_001), null);
assert.equal(secondsLeft(0, IDLE_MS - 60_000), 60);
assert.equal(secondsLeft(0, IDLE_MS - 500), 1);
assert.equal(secondsLeft(0, IDLE_MS), 0);
assert.equal(secondsLeft(0, IDLE_MS * 10), 0); // a laptop that slept
console.log("idle ok");
