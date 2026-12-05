// self-check: node --experimental-strip-types lib/app/adapters/account.test.ts
import assert from "node:assert";
import acc from "../../../contracts/recorded/account.json" with { type: "json" };
import sess from "../../../contracts/recorded/account.sessions.json" with { type: "json" };
import { toProfileInput, toSessions } from "./account.ts";
const a = acc.data;
const p = toProfileInput(a);
assert.equal(p.name, a.name); assert.ok(p.locale === "en" || p.locale === "fr");
const s = toSessions(sess.data);
assert.ok(s.length > 0); assert.equal(s[0].current, true); assert.equal(s.filter((x) => x.current).length, 1);
console.log("account adapter ok");
