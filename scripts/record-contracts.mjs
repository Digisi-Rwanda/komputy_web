// Signs in to the local API as the seeded owner and saves real GET responses to contracts/recorded/*.json.
// Agents map these shapes in lib/app/adapters; re-run after server changes. Usage: node scripts/record-contracts.mjs [baseUrl]
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const EMAIL = process.env.DEMO_EMAIL ?? "a.mugisha@kivubank.rw";
const PASSWORD = process.env.DEMO_PASSWORD ?? "Komputy2026"; // local seed password (make seed prints it)
let cookie = "";
const h = (extra = {}) => ({ origin: BASE, cookie, "content-type": "application/json", "idempotency-key": crypto.randomUUID(), ...extra });
const keep = (res) => { for (const c of res.headers.getSetCookie()) { const [kv] = c.split(";"); const k = kv.split("=")[0]; cookie = [...cookie.split("; ").filter((x) => x && !x.startsWith(k + "=")), kv].join("; "); } };
async function call(method, path, body) {
  const res = await fetch(BASE + path, { method, headers: h(), body: body && JSON.stringify(body), signal: AbortSignal.timeout(120_000) });
  keep(res);
  return res.json().catch(() => null);
}

const out = "contracts/recorded";
mkdirSync(out, { recursive: true });
const save = (name, v) => writeFileSync(`${out}/${name}.json`, JSON.stringify(v, null, 2));

await call("POST", "/api/auth/sign-in", { email: EMAIL, password: PASSWORD });
const ws = await call("GET", "/api/workspaces");
save("workspaces", ws);
const wsId = (ws?.data ?? []).find((m) => /Kivu/.test(m.workspace.name))?.workspace?.id ?? ws?.data?.[0]?.workspace?.id;
if (wsId) await call("POST", "/api/workspaces/select", { workspaceId: wsId });

const runs = await call("GET", "/api/ecl/runs?limit=20");
save("ecl.runs", runs);
const items = runs?.data?.items ?? [];
const done = items.find((r) => /signed/.test(r.status)) ?? items.find((r) => /review/.test(r.status)) ?? items[0]; // signed-off runs carry review events, recon and exports
const id = done?.id;

const GET = {
  "auth.session": "/api/auth/session", members: "/api/members", "workspace.current": "/api/workspaces/current",
  "workspace.attention": "/api/workspaces/current/attention", "workspace.security": "/api/workspaces/current/security",
  entitlements: "/api/entitlements", "entitlements.services": "/api/entitlements/services", "catalog.plans": "/api/catalog/plans",
  onboarding: "/api/onboarding", notifications: "/api/notifications", "notifications.unread": "/api/notifications/unread-count",
  "notifications.prefs": "/api/notifications/preferences", activity: "/api/activity?limit=20", audit: "/api/audit?limit=20",
  account: "/api/account", "account.sessions": "/api/account/sessions", "access-requests": "/api/access-requests",
  "access-requests.locked.leases": "/api/access-requests/locked/leases",
  "ecl.dashboard": "/api/ecl/dashboard", "ecl.trend": "/api/ecl/trend", "ecl.quota": "/api/ecl/runs/quota", "ecl.computed": "/api/ecl/computed-runs",
  "ecl.setup": "/api/ecl/setup", "ecl.setup.defaults": "/api/ecl/setup/defaults", "ecl.setup.templates": "/api/ecl/setup/templates",
  "ecl.reports.kinds": "/api/ecl/reports/kinds", "ecl.reports.exports": "/api/ecl/reports/exports",
  "leases.register": "/api/leases/register?pageSize=50", "leases.inbox": "/api/leases/inbox", "leases.close.periods": "/api/leases/close/periods",
  "leases.journals": "/api/leases/journals", "leases.imports": "/api/leases/imports", "leases.intake": "/api/leases/intake",
  "leases.reports": "/api/leases/reports", "leases.reports.kinds": "/api/leases/reports/kinds", "leases.setup": "/api/leases/setup",
  "leases.views": "/api/leases/register/views", "leases.counterparties": "/api/leases/register/counterparties",
};
if (id) Object.assign(GET, Object.fromEntries(["", "summary", "segments", "explorer", "movement", "loans?limit=5", "exceptions?limit=5", "reconciliation", "inputs", "outputs", "methodology", "audit", "pd-matrix", "pd-preview", "review", "review/reviewers"]
  .map((p) => [`ecl.run.${p.split("?")[0].replace("/", ".") || "detail"}`, `/api/ecl/runs/${id}${p ? "/" + p : ""}`])));

for (const [name, path] of Object.entries(GET)) { save(name, await call("GET", path)); process.stdout.write("."); }

const loans = (await call("GET", `/api/ecl/runs/${id}/loans?limit=1`))?.data;
const loanId = loans?.rows?.[0]?.id ?? loans?.rows?.[0]?.loanId;
if (loanId) save("ecl.run.loan", await call("GET", `/api/ecl/runs/${id}/loans/${encodeURIComponent(loanId)}`));
const others = items.filter((r) => r.id !== id && /signed/.test(r.status));
if (others[0]) save("ecl.compare", await call("GET", `/api/ecl/compare?a=${others[0].id}&b=${id}`));
const lItems = (await call("GET", "/api/leases/register?pageSize=50"))?.data?.items ?? [];
const lease = lItems.find((l) => l.status === "approved") ?? lItems[0]; // approved leases carry decidedBy and a schedule
if (lease) for (const p of ["", "schedule", "versions", "audit"]) save(`leases.lease${p ? "." + p : ""}`, await call("GET", `/api/leases/register/${lease.id}${p ? "/" + p : ""}`));
const period = (await call("GET", "/api/leases/close/periods"))?.data?.[0]?.period;
if (period) save("leases.close.period", await call("GET", `/api/leases/close/${period}`));
console.log(`\nrecorded to ${out} (run ${done?.ref ?? "none"}, lease ${lease?.code ?? "none"})`);
