// self-check: node --experimental-strip-types lib/app/adapters/admin.test.ts
import assert from "node:assert";
import { seatsLabel, skipReason, sortMembers, toAuditRow, toProducts, toProfileInput } from "./admin.ts";
import members from "../../../contracts/recorded/members.json" with { type: "json" };
import current from "../../../contracts/recorded/workspace.current.json" with { type: "json" };
import ents from "../../../contracts/recorded/entitlements.json" with { type: "json" };
import seats from "../../../contracts/recorded/entitlements.seats.json" with { type: "json" };
import invited from "../../../contracts/recorded/members.invites.json" with { type: "json" };
import audit from "../../../contracts/recorded/audit.json" with { type: "json" };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const R: Record<string, { data: any }> = { "members.json": members, "workspace.current.json": current, "entitlements.json": ents, "audit.json": audit };
const rec = (f: string) => R[f].data;

const m = sortMembers(rec("members.json"));
assert.equal(m[0].workspaceRole, "owner", "owner first");
assert.ok(m.findIndex((x) => x.status === "disabled") > m.findLastIndex((x) => x.status === "active"), "disabled after active");

const w = rec("workspace.current.json");
const p = toProfileInput(w);
assert.equal(p.name, w.name); assert.match(p.fiscalYearEnd, /^\d\d-\d\d$/);

const prods = toProducts(rec("entitlements.json"));
assert.equal(prods.find((x) => x.service === "ecl")?.name, "Expected Credit Loss");
assert.ok(prods.every((x) => x.href.startsWith("/")));

const a = rec("audit.json");
const rows = a.items.map(toAuditRow);
assert.equal(rows.length, a.items.length);
assert.ok(rows.every((r: { ts: string }) => r.ts.length > 0));
assert.equal(rows[0].system, a.items[0].actorId === null);
assert.equal(seatsLabel(seats.data), "4 of 10 active · 1 invited");
assert.equal(seatsLabel({ ...seats.data, limit: null }), "4 active · 1 invited");
assert.equal(skipReason(invited.data.skipped[0].reason), "Already a member");
console.log("admin adapter ok");
assert.deepEqual(prods.find((x) => x.service === "leases")?.chip, ["trial_ended", "Trial ended"]);
