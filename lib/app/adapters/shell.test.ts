// self-check: node --experimental-strip-types lib/app/adapters/shell.test.ts
import assert from "node:assert";
import sess from "../../../contracts/recorded/auth.session.json" with { type: "json" };
import notes from "../../../contracts/recorded/notifications.json" with { type: "json" };
import prefs from "../../../contracts/recorded/notifications.prefs.json" with { type: "json" };
import act from "../../../contracts/recorded/activity.json" with { type: "json" };
import dash from "../../../contracts/recorded/ecl.dashboard.json" with { type: "json" };
import attn from "../../../contracts/recorded/workspace.attention.json" with { type: "json" };
import onb from "../../../contracts/recorded/onboarding.json" with { type: "json" };
import trend from "../../../contracts/recorded/ecl.trend.json" with { type: "json" };
import { dayGroup, fixHref, lockedServices, shortName, toAttention, toChecklist, toEvent, toLatest, toNotification, toPrefs, toTrend, type EventDto, type NotificationDto, type PrefsDto, type RunDto, type AttentionDto, type OnboardingDto } from "./shell.ts";
import type { Entitlement } from "../../../types/domain.ts";

assert.equal(shortName("Kivu Commercial Bank"), "KCB");
assert.equal(shortName("Northgate"), "NORT");
const locked = lockedServices(sess.data.workspace.entitlements as Entitlement[]);
assert.ok(locked.has("credit-score") && locked.has("ifrs17") && !locked.has("ecl") && !locked.has("leases"));

const now = new Date("2026-12-02T15:00:00Z");
assert.equal(dayGroup("2026-12-02T11:23:38.409Z", now), "today");
assert.equal(dayGroup("2026-12-01T11:00:00Z", now), "yesterday");
const ns = (notes.data.items as NotificationDto[]).map((n) => toNotification(n, now));
assert.equal(ns.length, notes.data.items.length);
assert.equal(ns.filter((n) => n.unread).length, notes.data.items.filter((n) => !n.read).length);
assert.equal(ns[0].href, "/admin/plan", "server href passes through");
assert.equal(fixHref("/admin/services"), "/admin/plan", "fallback remaps old paths"); assert.equal(fixHref("/ecl/runs/RUN-1/summary"), "/ecl/runs/RUN-1");

const p = toPrefs(prefs.data as PrefsDto);
const dev = p.groups.find((g) => g.group === "Security")!.rows[0];
assert.ok(dev.app.locked && dev.app.on, "security cells always on");
assert.equal(p.muted.length, 4);

const ev = (act.data.items as EventDto[]).map(toEvent);
assert.equal(ev.length, act.data.items.length);
const sysEv = ev.find((e) => e.system); if (sysEv) assert.equal(sysEv.actor, "System");
assert.match(ev[0].ts, /^\d\d \w{3} \d\d:\d\d:\d\d$/);

const l = toLatest(dash.data.latest as unknown as RunDto)!;
assert.equal(Math.round(l.total * 100), Math.round(Number((dash.data.latest as unknown as RunDto).totalEcl) * 100));
assert.equal(Math.round(l.share[1] + l.share[2] + l.share[3]), 100);
assert.equal(toLatest(null), null);

const a = (attn.data as AttentionDto[]).map(toAttention);
assert.equal(a[0].href, "/admin/requests");
const c = toChecklist(onb.data as OnboardingDto, sess.data.user, true);
assert.ok(c.find((x) => x.id === "invite")!.done && !c.find((x) => x.id === "mfa")!.done);
assert.equal(toTrend(trend.data).length, trend.data.length);
console.log("shell adapter ok");
