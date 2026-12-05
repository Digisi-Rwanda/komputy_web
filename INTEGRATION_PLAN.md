# Komputy_Web_Final ↔ komputy_server: integration plan

Goal: the new UI (`Komputy_Web_Final`) replaces `komputy_web` as the frontend for `komputy_server`. Every screen reads real data, and every button does its real job. Locally, one command runs the whole stack. Production deploys from a git push, exactly as it does today.

This plan rests on three read-only surveys:
- the old web app's integration layer
- the server (NestJS + Drizzle + BullMQ + Python workers)
- every getter and action in the new UI

Where this plan names an endpoint, the server already exposes it, unless it is marked **NEW** (an addition to the server) or **CHANGE** (a change to an existing route).

---

## 0. Decisions (read first)

| # | Decision | Why |
|---|---|---|
| D1 | **Copy the old integration layer, don't rewrite it.** The API client, upload, realtime, React Query keys, session, step-up and proxy come from `komputy_web/src/lib/{api,query,auth}`, `src/lib/realtime.ts`, `src/proxy.ts`, `src/app/api/realtime/stream/route.ts` and `src/app/healthz/route.ts`. | It is proven against this exact server (cookies, refresh, CSRF/Origin, idempotency, SSE, presigned multipart). |
| D2 | **Browser fetches through a same-origin `/api` rewrite.** `next.config.ts` rewrites `/api/:path*` to `${API_URL}/api/:path*`. Drop `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL`. | Cookies are same-origin. The server's CSRF guard and CORS already expect this in production. No CORS setup is needed locally either. |
| D3 | **Client-side data with TanStack Query.** Route `page.tsx` files stay thin server components (metadata, params). The screens fetch with hooks, and `loading.tsx` skeletons and empty/error states already exist. | The old app works this way. Server-side fetching would need cookie forwarding plus refresh handling on the server, for no user-visible gain behind a login. |
| D4 | **Adapters keep the screens unchanged.** For each area, `lib/app/adapters/<area>.ts` maps the API DTO to the view type the screen already uses: money strings become numbers, ULID becomes `id` with `ref` for display, ISO dates become labels. Screens swap `getX()` fixtures for `useX()` hooks and keep their props. | This is the smallest diff to about 60 polished screens. Contract drift then stays in one file per area. |
| D5 | **Runs are routed by server id, shown by `ref`.** `/ecl/runs/[id]` takes the ULID and displays `RUN-0143` from `ref`. Lease detail uses the server id the same way and shows `LSE-xxxx`. Old URLs can redirect if needed. | The server's primary keys are ULIDs. `ref` is display-only, and the server's `max+1` numbering can collide. |
| D6 | **The server bends where the UI shows a real need.** That means a short list of NEW or CHANGE endpoints (§6), each small and kept within the existing module patterns: `@Route`, zod DTO, outbox for jobs. | You asked for both sides to meet. No speculative endpoints. |
| D7 | **Fixtures stay as the offline and storybook source only.** `/app-kit` keeps them, and the runtime screens never import `lib/app/fixtures` or `fx/*` (enforced by a layer check, §8). | This prevents a "looks wired but is mock" regression. |
| D8 | **Deploy target is Render, not Railway.** `komputy_server/render.komputy.yaml` builds `komputy-frontend` from `github.com/Digisi-Rwanda/komputy_web@main`, with `autoDeployTrigger: checksPass`. | No Railway config exists in either repo. See §9 for how the new UI goes live. |

---

## 1. Target architecture

```
Browser ──same-origin──► Next (Komputy_Web_Final, :3000)
   │  /api/*  ─rewrite──────────────►  NestJS API (:4100, /api/*)
   │  /api/realtime/stream ─route handler (unbuffered SSE, forwards cookie/last-event-id)─► API
   │  proxy.ts: verify komputy_access JWT via /api/auth/jwks; gate (app) routes
   ▼
React Query cache  ◄── SSE events invalidate keys (realtime.ts) + polling fallback
Uploads: presign (API) → XHR PUT direct to MinIO/R2 (progress, abort) → complete (API)
```

Layers in the new repo, matching its existing atoms → molecules → organisms → screens → routes structure:

| Layer | Folder | Changes |
|---|---|---|
| Transport | `lib/api/client.ts`, `lib/api/upload.ts` | Copied from old. Replaces the current `lib/api.ts`, which is re-exported so auth keeps working. |
| Session / auth | `lib/auth/session.tsx`, `step-up.tsx`, `auth.ts`, `proxy.ts` | Copied. Fix `safeNext`/`go` to fall back to `/hub`: there is no `/dashboard` route, which is a live bug today. |
| Query | `lib/query/client.tsx` (provider, defaults), `lib/query/keys.ts` (`qk`) | Copied. Keys are extended for the new screens. |
| Realtime | `lib/realtime.ts`, `app/api/realtime/stream/route.ts` | Copied unchanged. |
| Area hooks | `lib/ecl/*.ts`, `lib/leases/*.ts`, `lib/workspace/*.ts`, `lib/account.ts` | Copied from old, trimmed to the endpoints the new UI uses, plus the NEW endpoints. |
| Adapters | `lib/app/adapters/{ecl,run,wizard,leases,admin,shell}.ts` | **New.** DTO → view types. Each has an assert self-check against a recorded server response. |
| Atoms / molecules | `components/app/atoms`, `molecules` | Mostly untouched. Two additions: `Dropzone` gets real progress, error and abort props from `upload.ts`, and `Button` gets a `pending` state used by mutations (if not already there). |
| Organisms / screens | `components/app/screens/**`, `shell/**` | Swap getters for hooks. Replace every `notWired`/`soon`/`toast`-only action with its mutation (§5). |
| Routes | `app/(app)/**` | Wrap the tree in `<Providers>` (QueryClient, Session, StepUp, Toast). Pages pass params and searchParams through. |

---

## 2. Phase plan and agents

Phases run in order, and the agents inside a phase run in parallel. Build, tsc and lint run **once per phase, at its end**.

| Phase | Owner(s) | Output | Done when |
|---|---|---|---|
| **P0 Foundations** | conductor (me) | `/api` rewrite and headers in `next.config.ts`; `API_URL` env; `lib/api`, `lib/query`, `lib/auth`, `lib/realtime.ts`, `proxy.ts`, SSE route, `/healthz`; `<Providers>` in `app/(app)/layout.tsx`; deps `@tanstack/react-query` and `zod`; `npm run dev:stack`; Makefile points at the new repo | Sign in with the seeded Kivu user lands on `/hub` with a real session. Signed-out `/hub` redirects to `/sign-in?next=/hub`. SSE connects. |
| **P1 Shell + identity** | agent A | Shell (ContextPanel, UserMenu, CommandPalette, notifications badge, workspace switcher, sign-out); `/hub`, `/home`, `/notifications`, `/activity`; `/account/*` (profile, password, MFA setup with real otpauth QR, backup codes, sessions, appearance); `/admin/*` (members, invites, roles, security, profile, logo, audit + CSV + verify, transfer and close with step-up); `/locked/*` (ask-admin, trial, waitlist); onboarding redirect | Every action in §5.1–5.4 hits the API and is invalidated by SSE. |
| **P2 ECL wizard** | agent B | `/ecl/runs/new/*`: create draft, PATCH details, presigned PD/LGD/EAD uploads with progress, validate jobs + checks, accept warnings, PD preview/matrix/terms, LGD and EAD loan walk-throughs (NEW), review, compute (202), progress, cancel (NEW), failure, retry | A sample run goes from upload to computed on the local stack. |
| **P2 ECL results** | agent C (parallel with B) | `/ecl`, `/ecl/runs` (cursor paging, facets, rerun, duplicate, delete, archive), run detail (summary, review bar, comments, submit/return/sign-off with step-up OTP), results/segment/loan, exceptions, audit (inputs, methodology, reconciliation, outputs, downloads) | All of a seeded run's screens show server numbers that reconcile. |
| **P3 ECL module** | agent D | `/ecl/compare`, `/ecl/reports` (kinds, generate, poll/SSE, download, exports paging), `/ecl/setup` (segments CRUD + batch, collateral types, thresholds, defaults, templates), `/ecl/get-started`, sample run (`POST /ecl/sample`), `?sample=1` banner from the real sample run | — |
| **P3 Leases** | agent E (parallel with D) | Overview (NEW dashboard), register (paging, views, bulk submit, export), detail (schedule, versions, documents, events, rate), new lease (draft → calculate → submit; IBR from `/rate`; rate override), close (start/steps/generate/payments/lock/reopen), journals (export/post), imports, intake (Claude extraction), inbox, reports, setup | A lease goes draft → approved → in Nov close → journal posted, all locally. |
| **P4 Server gaps** | agent F (starts in P1, runs alongside) | NEW/CHANGE endpoints in §6, each with a zod DTO, a test, and the OpenAPI regenerated | `make test` is green on the server. |
| **P5 Verification** | conductor + one review agent | Full click-through script (§8), contract tests, layer check, `npm run check`, CI green | §8 checklist complete. |

Rules for every agent:
- Reuse the copied hooks and adapters.
- Never import fixtures in runtime code.
- No builds mid-work.
- Don't touch the other agents' areas.
- Report the endpoints touched and any contract mismatches.

---

## 3. Foundations in detail (P0)

1. **Dependencies:** `npm i @tanstack/react-query zod`. Node 22 (`engines` + `.nvmrc`).
2. **`next.config.ts`**: merge the old config's pieces into the current one, keeping `cacheComponents`, the turbopack CSS rule and `partialPrefetching`:
   - Rewrite `/api/:path*` → `${API_URL}/api/:path*`. Add `http://` when Render passes a bare hostport. Fail the production build if `API_URL` is missing.
   - Security headers (CSP allowing `https://*.r2.cloudflarestorage.com` and local MinIO `http://localhost:9050` in dev, HSTS, X-Frame-Options DENY…).
   - The host redirect `komputy-frontend.onrender.com` → `komputy.com`.
   - Marketing redirects from the old site, so old URLs keep working.
3. **Environment:** `.env.example` holds `API_URL=http://localhost:4100`, `JWKS_URL` (optional) and `NEXT_PUBLIC_SITE_URL`. Remove `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL` from the code.
4. **`proxy.ts`:** copy as-is.
   - Protected prefixes: `/hub /home /ecl /leases /admin /account /notifications /activity /locked /select-workspace /new-workspace`, plus `/app-kit` in production.
5. **Auth forms:** they already call the right endpoints. Switch them from `apiFetch` to the copied `api` client with `noRefresh: true`, and change the fallback to `/hub`.
   - The SSO button currently calls `/api/auth/sso`, which always returns 501. Hide it until SSO exists. This is cheaper than a dead button.
6. **`/healthz` route:** needed for the Render health check.
7. **Local stack.** Add a `npm run dev:stack` script to `Komputy_Web_Final`. It runs `make -C ../komputy_server up WEB_DIR=../Komputy_Web_Final`.
   - **CHANGE** in the server `Makefile`: the hardcoded `../komputy_web` becomes `$(WEB_DIR)`, defaulting to `../Komputy_Web_Final`.
   - After that, `make up` from either repo starts Postgres, Redis, MinIO, Mailpit, migrations, the API, the workers and the new web app. `make seed` loads Kivu Commercial Bank. Mail is visible at http://localhost:8050.

---

## 4. Data mapping: getter → endpoint(s) → hook

The `qk` key is shown in brackets. "adapter" means a DTO → view mapping is needed.

| Screen | Today (fixture getter) | Real source | Notes |
|---|---|---|---|
| Shell | `me`, `workspace(s)`, `unreadCount`, palette | `GET /auth/session`, `/workspaces`, `/notifications/unread-count`; SSE `notifications.new` | Palette pages are static; palette actions are mutations. |
| /hub | getHub | `/entitlements/services`, `/workspaces/current/attention`, `/onboarding`, `/ecl/runs/quota`, `/ecl/dashboard` (latest) | checklist comes from `/onboarding` |
| /home | getHome | `/ecl/trend`, `/workspaces/current/attention`, `/activity?limit=5`, `/leases/close/periods` (close progress) | "Rearrange cards" saves layout locally (shortcut); the date picker sets the `/ecl/trend` range |
| /notifications | getNotifications | `/notifications`, `/notifications/preferences`, `PUT /notifications/muted`, `POST /notifications/read` | |
| /activity | getActivity | `/activity?cursor&limit&service&from&to` | keyset paging replaces the first-page shortcut |
| /ecl | getEclDashboard | `/ecl/dashboard`; empty state when it reports no runs; `/ecl/setup` for the setup checklist | `?state=empty` becomes the real empty state |
| /ecl/runs | getRuns | `/ecl/runs?q,status,year,creator,cursor,limit` (facets drive the filters), `/ecl/runs/quota` | filters move to the URL so links can be shared |
| New run details | getNewRun | `POST /ecl/runs`, `PATCH /ecl/runs/:id`, `/ecl/setup/defaults`, `/ecl/runs/quota` | the draft id goes in the URL: `/ecl/runs/new/pd?run=<id>` |
| PD step | getPdPreview | uploads `kind=pd`, `POST :id/validate?scope=pd` → `GET :id/validation-jobs/:jobId` (SSE `ecl.validation.updated`), `POST :id/accept-warnings`, `POST/GET :id/pd-preview`, `GET :id/pd-matrix` | adapter: checks, matrix, term rows |
| LGD step | getLgd, getLgdWalk | uploads `kind=lgd`, validate `scope=lgd`, **NEW** `GET :id/lgd/loans` + `GET :id/lgd/loans/:loanId` (discounted-collateral steps) | §6 N1 |
| EAD step | getEad | uploads `kind=ead`, validate `scope=ead`, `GET :id/reconciliation` (**CHANGE**: type its schema), **NEW** `GET :id/ead/loans/:loanId` (schedule + steps 3–10) | §6 N2, C1 |
| Review | getReview | `GET /ecl/runs/:id` (inputs + validation summary), `/ecl/runs/quota` | |
| Compute | getCompute | `POST :id/compute` (202); progress via SSE `ecl.run.progress` + poll `GET :id` every 5s; failure details from the run; **NEW** `POST :id/compute/cancel` | §6 N3 |
| Run summary | getRunHeader, getRunSummary | `GET :id`, `:id/summary`, `:id/segments`, `:id/review`, `:id/review/reviewers` | |
| Results | getResults | `:id/loans?segment&stage&q&minEcl&capped&cursor` (`{rows,next,total}`), `:id/explorer` | |
| Segment | getSegment | `:id/segments`, `:id/loans?segment=`, `:id/pd-matrix?segment=`; **NEW** `:id/segments/:segment/pd-history` | §6 N4 |
| Loan | getLoan | `:id/loans/:loanId` (**CHANGE**: include the monthly rundown) | §6 C2 |
| Exceptions | getExceptions | `:id/exceptions?category&cursor` | |
| Run audit tabs | getAudit (run) | `:id/inputs`, `:id/methodology`, `:id/audit`, `:id/reconciliation`, `:id/outputs`, `:id/outputs/:kind/download`, `:id/uploads/:uploadId/download` | rename the export to `getRunAudit` (two exports are currently both named `getAudit`) |
| Compare | getCompare | `/ecl/compare?a&b`, `:id/movement` | "Compute comparison" is unnecessary if `compare` always computes: verify; otherwise §6 N5 |
| Reports | getReports | `/ecl/reports/kinds`, `/ecl/reports/exports?cursor`, `POST /ecl/runs/:id/reports` → poll `GET :id/reports/:jobId` / SSE `ecl.report.ready`, `/ecl/files/:fileId/download`, `POST :id/bundle` | |
| Setup | getSetup | `/ecl/setup`, segments CRUD + batch, collateral types, `PUT thresholds`, `PUT defaults`, `templates/:kind/download` | reviewer-only writes (`ecl.review`), so `?role=reviewer` becomes the real permission check |
| Sample banner | `sample` constant | `POST /ecl/sample`; the run is flagged as sample in the run DTO (**CHANGE** if the flag is missing) | |
| Locked leases | getLockedLeases | `/access-requests/locked/leases`, `POST /access-requests/ask-admin` / `trial` | |
| Soon products | getSoonProduct | `/catalog/services`, `POST /access-requests/public/waitlist` (or `service`) | |
| Admin members | getMembers | `/members`, `/workspaces/current/security`, invites endpoints | |
| Admin profile | getWorkspaceProfile | `/workspaces/current`, `PATCH current/profile`, `PUT current/logo` (presigned via `/files/uploads`) | |
| Admin plan | getPlan | `/entitlements`, `/catalog/plans`, `/ecl/runs/quota`; **invoices: no backend** → the section shows "Billing is handled by your account manager" plus `POST /access-requests/more-capacity` | §6 decision B1 |
| Admin audit | getAudit (admin) | `/audit?cursor`, `/audit/export.csv`, `POST /audit/verify` | |
| Admin danger | getDanger | `/members` (admins), transfer/close with step-up | |
| Account | getAccountProfile, getAccountSecurity | `/account`, `/account/sessions`, mfa/*, password, email-change, appearance, photo | |
| Leases overview | getLeasesOverview | **NEW** `GET /leases/dashboard` (totals, rundown, next 30 days payments, expiring, period status) | §6 N6 |
| Register | getLeaseRegister | `/leases/register?page&pageSize&filters`, views, counterparties, `POST submit` | |
| Lease detail | getLease | `:id`, `:id/schedule`, `:id/versions`, `:id/audit`, documents, events preview/commit, `:id/duplicates` | |
| New lease | getLeaseDraft | `POST /leases/register` (draft) → `PATCH :id` with `rev` per step → `GET :id/rate?start&end` → `POST :id/rate-override` → `POST :id/calculate` → `POST :id/submit` | wizard state persists server-side (removes the shortcut) |
| Close | getLeaseClose | `/leases/close/periods`, `/:period`, start, steps complete, generate (SSE `leases.close.generated`), payments, lock (step-up), reopen | |
| Journals / imports / intake / inbox / reports / setup | `getLease*` | endpoints as listed in the server inventory | the intake extraction needs `ANTHROPIC_API_KEY` on the server |

---

## 5. Action wiring (every button)

Every mutation follows the same pattern:
- The `api.post/patch/del` call carries an idempotency key, which the client adds automatically.
- On success, invalidate the area's `qk` prefix and show `toast`.
- On 422, `ApiError.fields` maps onto form fields. On 403, the action is disabled with the server's reason. On 409, the record is reloaded and the user is told "changed by someone else".
- Destructive or privileged actions go through `useStepUp()`.

### 5.1 Shell
- **Workspace switch:** `POST /workspaces/select`, then `resetQueries`.
- **New workspace:** link to `/new-workspace`.
- **Sign out:** `POST /auth/sign-out`, then `qc.clear()`, then go to `/sign-in`.
- **Docs:** link to `/updates`, or the docs URL once there is one.
- **Palette actions:** mapped to the same mutations.

### 5.2 Hub / home / notifications / activity
- **Hub:**
  - Request access: `POST /access-requests/ask-admin`, or `trial` when the service is trialable.
  - Waitlist / interest: `POST /access-requests/public/waitlist`.
  - Welcome modal: shown on the first session, from `onboarding.me`; `PATCH /onboarding/me` on dismiss.
- **Notifications:**
  - Mark read: `POST /notifications/read`.
  - Preferences: `PATCH /notifications/preferences`.
  - Mute: `PUT /notifications/muted`.
  - Row actions: deep links from the notification's `href`.
- **Activity:**
  - Date range and filters become query params.
  - "Load more" pages by cursor.

### 5.3 Account
- **MFA setup:** `POST /account/mfa/setup` returns `{uri, secret, backupCodes}`. A real QR is rendered from `uri` (add `qrcode`, about 10 kB; it is the only new dependency). Then `POST mfa/verify`, and the `?mfa=on` state comes from the session.
- **Disable MFA / regenerate backup codes:** with password.
- **Password:** `POST /account/password`.
- **Email change:** `POST /account/email-change`, which sends a confirmation to the new address.
- **Sessions:** `DELETE /account/sessions/:id`, `POST revoke-others`.
- **Appearance:** `PUT /account/appearance` (density, amount format; theme stays light-only).
- **Photo:** presigned upload, then `PUT /account/photo`.

### 5.4 Admin
- **Invites:** `POST /members/invites` returns `{sent, skipped}`. Skipped rows are shown inline. Resend and revoke use the invites endpoints.
- **Roles:** workspace role and service role use the members PATCH routes.
- **Status:** `PATCH /members/:id/status` covers disable and re-enable.
- **Remind MFA:** `POST /members/remind-mfa`.
- **Reset a member's two-step:** **NEW** `POST /members/:id/reset-mfa` (step-up). Today only staff can do this. §6 N7.
- **Security:** require MFA, session hours and allowed domains all use `PATCH /workspaces/current/security`. Verify that the DTO has `sessionHours` and `domains`; otherwise CHANGE C3.
- **Profile and logo:** `PATCH /workspaces/current/profile`; logo via presigned upload, then `PUT /workspaces/current/logo`.
- **Transfer ownership / close workspace:** step-up, then the endpoint. The close confirmation is the typed workspace name.
- **"Request data export":** **NEW** `POST /workspaces/current/export` (queues a zip of runs, files, journals and audit, and emails a link). §6 N8.
- **Audit:** CSV export is a link to `/audit/export.csv`. "Verify chain" calls `POST /audit/verify`.

### 5.5 ECL
- **Runs list:**
  - Rerun / duplicate: `POST :id/rerun` / `duplicate`, then navigate to the new run.
  - Archive: `POST :id/review/archive`.
  - Delete draft: `DELETE :id`.
  - Failed banner: "Retry" calls `POST :id/compute`; "Edit inputs" links to the wizard with `?run=`.
  - CSV export pages through the cursor, 200 rows at a time (copy the old implementation).
- **Wizard:**
  - Each Dropzone calls `uploadEclInput(runId, kind, file, {onProgress, signal})`, then `validate?scope=`. The xlsx header pre-check (`xlsx-precheck.ts`) runs before upload.
  - Template / column guide: `GET /ecl/setup/templates/:kind/download`.
  - Remove file: `DELETE :id/uploads/:uploadId`.
  - Accept warnings: `POST :id/accept-warnings {kind, comment}`.
  - "Apply & recheck": `PATCH` the run (date / segment mapping), then validate again.
  - Methodology notes: `PATCH` the run's description field, or a comment (`POST review/comment`).
- **Compute:**
  - Start: `POST :id/compute`. Progress comes from SSE, with polling as the fallback.
  - Cancel: N3. Retry: `POST :id/compute` again.
  - Failure screen: built from the run's `failure` block.
- **Review:**
  - Comment: `POST review/comment`.
  - Submit / resubmit: `POST review/submit` / `resubmit` (with `reviewerId`).
  - Return: `POST review/return` (comment of at least 3 characters).
  - **Sign-off with OTP:** the UI collects a 6-digit code, `POST /auth/step-up {code}` returns a token, then `POST review/sign-off` with `x-step-up-token`. **CHANGE C4:** mark sign-off and return `stepUp: required`, so the server enforces what the UI shows. Users without MFA enter their password in the same sheet; step-up already accepts either.
  - Segregation of duties: `canSignOff` from `ReviewOut` drives the disabled reason.
- **Downloads:**
  - Workbook / zip: `POST :id/workbooks` or `bundle` (202). The download link arrives via SSE `ecl.workbooks_ready`/`ecl.bundle.ready`, or by polling.
  - Outputs: `GET :id/outputs/:kind/download`.
  - Inputs: `GET :id/uploads/:uploadId/download`.
- **Reports:** generate calls `POST :id/reports`, then a race between the SSE event and polling. Download via `GET /ecl/files/:fileId/download`. Exports page by cursor.
- **Setup:** segment rename/add/batch/delete, collateral types, `PUT thresholds` (the server versions them, which replaces the local "v5" bump), `PUT defaults`.

### 5.6 Leases
- **Register:**
  - Saved views: `POST/DELETE /leases/register/views`.
  - Bulk submit: `POST /leases/register/submit {ids, approverId}`.
  - Delete draft: `DELETE :id/draft`.
  - Export: CSV paged client-side.
  - Download schedule: from `:id/schedule`.
  - Terminate: events flow (`events/preview`, then `events`).
- **Detail:**
  - Duplicate: `POST /leases/register` from a copy of the lease.
  - Events: modify, extend or terminate.
  - Documents: presign, `complete`, `url`, `delete`.
- **New lease:** described in §4. Evidence upload uses the documents endpoints. Submit calls `POST :id/submit` and navigates to `register?view=pending`.
- **Close:**
  - Start, then step complete.
  - Generate: 202, with progress from SSE `leases.close.generated`.
  - Payments: resolve via PATCH.
  - Post journals: `POST /leases/journals/:code/post {erpRef}`. The UI's code modal becomes the ERP reference field plus step-up.
  - Lock: `POST :period/lock` (step-up).
  - Checklist PDF: `POST /leases/reports` with kind `close_checklist` (verify the kind exists; otherwise N9).
- **Imports and intake:** reuse the old flow screens' logic: presign, complete, mapping, accept warnings, commit.
- **Overview "Renew / vacate":** navigates to the lease's events flow.

---

## 6. Server changes (agent F): small, in existing patterns

| Id | Change | Why (screen) | Size |
|---|---|---|---|
| N1 | `GET /ecl/runs/:id/lgd/loans?coverage&q&cursor` + `GET …/lgd/loans/:loanId`: per-loan discounted-collateral walk (from LGD engine output already persisted) | P19 LGD loans & step walkthrough | M |
| N2 | `GET /ecl/runs/:id/ead/loans/:loanId`: forward schedule + per-month steps 3–10 | P21 EAD loan rundown | M |
| N3 | `POST /ecl/runs/:id/compute/cancel`: marks the run cancelled; the worker checks the flag between stages | Compute "Cancel" | S |
| N4 | `GET /ecl/runs/:id/segments/:segment/pd-history`: loan-level PD history rows | P25 table | S |
| N5 | Only if `/ecl/compare` doesn't compute movement for any pair: `POST /ecl/compare` (202) | Compare "compute comparison" | S |
| N6 | `GET /leases/dashboard`: totals, 36m rundown, payments next 30d, expiring, current period, inbox counts | P35 overview (today that takes 5 calls) | M |
| N7 | `POST /members/:id/reset-mfa` (owner/admin, step-up) | Admin members menu | S |
| N8 | `POST /workspaces/current/export` (202, emails link) | Danger zone "Request export" | M |
| N9 | Report kind `close_checklist` if missing | Close checklist PDF | S |
| C1 | Type `runs/:id/reconciliation` output (zod), instead of `z.unknown()` | EAD reconciliation table | S |
| C2 | `loans/:loanId` includes the monthly rundown (`[{m, date, ead, pd, ecl, df}]`) | P26 loan drill-down | S |
| C3 | Workspace security DTO: `sessionHours`, `allowedDomains` if absent | Admin security | S |
| C4 | `review/sign-off` and `review/return` require step-up | P28/P44 sign-off OTP | S |
| C5 | Run DTO exposes `isSample` and `failure{stage, ref, at, message, affectedLoans}` | sample banner, failed banner | S |
| C6 | Makefile `WEB_DIR` variable (default `../Komputy_Web_Final`) | local one-command stack | XS |
| B1 | **Billing:** no backend; **don't build Stripe now.** The plan page shows real seats/quota from entitlements, and "Talk to sales / Add seats" calls `POST /access-requests/more-capacity`. Invoices list is hidden until a billing module exists. | /admin/plan | — |

After changing the server: run `make types`. That writes `contracts/openapi.json`, and the web adapters' contract tests (§8) read it.

**Not building (pushback):**
- **Server-saved home layout:** localStorage is enough.
- **Light/dark theme:** the design is light-only.
- **SSO:** the server returns 501; hide the button.
- **The `/platform` staff console:** the old app has it and the new UI does not. It is internal and staff-only, and its old screens keep working if we copy `src/app/platform` + `lib/platform` unstyled into the new repo. **Recommended:** copy it as-is in P1 so staff lose nothing, and restyle it later.
- **`/onboarding`, `/select-workspace`, `/new-workspace`:** the latter two exist in the new UI. `/onboarding` is copied from old (sign-up sends `next=/onboarding`).

---

## 7. Cross-cutting concerns

- **Permissions:** the session gives `workspaceRole` and the per-service roles (`services.ecl`, `services.leases`). A `can(action)` helper mirrors the server's `policy.ts` action names and only drives disabled reasons. The server stays the authority.
- **Money:** the API sends decimal strings. Adapters convert them with `Number()` for display and charts only. Totals shown to users come from the server and are never re-summed client-side, except for the existing self-check tests.
- **Dates:** ISO in, formatted with `Intl` in `Africa/Kigali` (or the workspace timezone from `/workspaces/current`).
- **Errors:** the existing `error.tsx`/`not-found.tsx` per segment. A 404 from a hook calls `notFound()` through a small `useOrNotFound`. A 403 renders the locked state.
- **Loading:** existing `loading.tsx` plus per-panel skeletons while queries resolve. Mutations disable their button with a spinner.
- **Realtime:** one `useRealtime()` in `<Providers>`. `keysFor(event)` is extended with the new keys. The fallback polling intervals are copied (5s run, 2.5s validation, 3s preview/report, 2s intake).
- **Uploads:** size limits match the server (lease import 20 MB, documents 25 MB, photo 10 MB). The ECL xlsx pre-check runs first. Cancel uses an AbortSignal.
- **Security:**
  - No tokens in JS: httpOnly cookies only.
  - Idempotency keys on every write.
  - Step-up for owner actions, sign-off, lock and post.
  - `safeNext` against open redirects.
  - CSP headers.
  - Fixtures banned from runtime.
- **Accessibility:** keep the existing focus traps and labels. Live regions announce job progress.

---

## 8. Verification (P5)

1. **Contract tests** (`lib/app/adapters/*.test.ts`, run by `npm test` with `node --experimental-strip-types`, as in the old repo): each adapter is fed a recorded response (`scripts/record-fixtures.mjs` against the local seeded API), and the mapped view type is asserted, including the money/total reconciliation the fixtures tests already check.
2. **Layer check** (`scripts/check-layers.mjs`, copied and extended):
   - No imports of `lib/app/fixtures` or `lib/app/fx/*` outside `app/(app)/app-kit` and tests.
   - No `"use server"`, no server-only libs.
   - No `notWired`/`soon(` left in `components/app/screens`.
3. **Scripts:** `npm run check` = `typecheck` + `lint` + `check:layers` + `test` + `build`. This is the same gate CI runs.
4. **Click-through on the local stack** (Playwright script in `scripts/e2e-smoke.mjs`, run manually):
   - sign up
   - verify via Mailpit
   - sign in
   - MFA on
   - invite Jean
   - sample run: create, upload PD/LGD/EAD, validate, compute, review, Jean signs off with OTP
   - results / segment / loan / exceptions / reports
   - new lease: submit, approve, Nov close, generate, post, lock
   - sign out

   The script records console errors and fails on any `notWired` toast text.
5. **Server:** `make test` is green; the new endpoints each have a test.

---

## 9. Going live (Render, git push)

The Render blueprint (`komputy_server/render.komputy.yaml`) builds `komputy-frontend` from **`Digisi-Rwanda/komputy_web` @ `main`**. Production `API_URL` comes from the backend's private hostport, so nothing else changes on the server side.

**Recommended path:** push the new UI to the existing `komputy_web` repo. This keeps Render, domains, env and CI wiring untouched.
1. Work in `Komputy_Web_Final`. When P5 is green, add the remote `origin = github.com/Digisi-Rwanda/komputy_web`, then push branch `redesign`, then open a PR. The diff replaces the old tree.
2. Copy `.github/workflows/ci.yml` from the old repo and point it at the new layout.
   - The dash guard greps `src/`, and the new repo has no `src`. Point it at `app components lib`.
   - The new UI has about 129 em/en dashes in copy. Either convert them to hyphens or commas, or drop the rule. **Recommended:** keep the rule and convert, since it is the existing brand rule.
3. `package.json`: `"start": "next start -p ${PORT:-3000}"`, `engines.node: 22.x`, `.nvmrc`.
4. Merge to `main`, then CI runs (`npm run check`), then Render deploys on `checksPass`, then the health check `/healthz` passes, then komputy.com serves the new UI.
5. **Rollback:** revert the merge commit and push. Render redeploys the old tree.

Alternative: a new repo, with `render.komputy.yaml` changed to it (`repo:`), then the blueprint synced. That means more moving parts, and the domain and env have to be re-attached, so it is not recommended.

Server changes (§6) deploy through the server repo's own CI and Render services. Migrations (if any) run in its `preDeploy`. **Order:** merge the server first (the new endpoints are additive and backward compatible), then the web.

---

## 10. Risks and open items

- **Shape drift.** The new screens assume fields the server may name or nest differently. Adapters isolate this, and the P2/P3 agents report every mismatch, which becomes a CHANGE row or an adapter fix.
- **Seed vs fixture numbers.** The server seed mirrors the *old* web mocks, so screens will show the server's numbers, not RUN-0143's 4,198,377.62. Expected. Optionally update the seed to the new story in P4.
- **Engine latency.** Compute runs on `ecl-calc` with concurrency 1. Compute progress states must handle "queued behind another run".
- **Intake** needs `ANTHROPIC_API_KEY` locally. Without it, intake screens show a "not configured" state (the server error type is surfaced).
- **Unverified so far:** the exact DTO fields for `/ecl/dashboard`, `/ecl/compare`, workspace security and report kinds. Each agent confirms these against `*.dto.ts` first and reports gaps before wiring.
- I did not open `.env`/`.env.example` in either repo. Variable names come from code.

---

## 11. Size estimate

| Phase | Work |
|---|---|
| P0 | ~25 files copied or adapted |
| P1 | ~25 screens/components touched |
| P2 | ~20 |
| P3 | ~25 |
| P4 | ~14 endpoint changes |
| P5 | tests + script |

Six agents plus the conductor, with builds only at the end of each phase.

---

## 12. Execution conventions (all agents follow these)

**Local stack (already running during the build):**
- API http://localhost:4100. Start it with `make -C ../komputy_server dev`, after `docker compose up` and `make migrate`.
- Web http://localhost:3000, run with `API_URL=http://localhost:4100 npx next dev -p 3000`. There is **one** shared dev server; agents do not start their own.
- Demo login: `a.mugisha@kivubank.rw` / `Komputy2026` (Owner of Kivu Commercial Bank). Other seeded users share the password. MFA users use TOTP secret `JBSWY3DPEHPK3PXP`.
- **Real response shapes:** `contracts/recorded/*.json`, written by `node scripts/record-contracts.mjs`. Re-run it after server changes.
- The machine is loaded, so API calls can take several seconds. Use generous timeouts.

**Code:**
- **Transport:** `import { api, ApiError, withStepUp } from "@/lib/api/client"`. Uploads come from `@/lib/api/upload`. Never call `fetch` directly from screens.
- **Hooks:** one file per area at `lib/hooks/<area>.ts`, e.g. `lib/hooks/ecl-runs.ts`.
  - Each hook uses `useQuery`/`useMutation` with keys from `lib/query/keys.ts` (`qk`).
  - Mutations invalidate their `qk` prefix.
  - Hooks return **view types** by passing the DTO through the area adapter.
- **Adapters:** `lib/app/adapters/<area>.ts`. These are pure functions from DTO to the view type the screen already uses.
  - Each has `<area>.test.ts`, which loads `contracts/recorded/<x>.json`, runs the adapter, and asserts the key fields and totals.
  - Run it with `node --experimental-strip-types`.
- **DTO types:** hand-written, next to the adapter, matching `komputy_server/api/src/modules/**/**.dto.ts`. **Read the server DTO before writing a type.**
- **Money:** decimal strings become `Number()` inside adapters only. Display totals from the server; never re-sum them for display.
- **Screens:** swap `getX()` fixture props for hooks. Keep the screen's visual structure; polish where the real data differs from the fixtures (long names, empty lists, many rows, zero values, nulls).
  - Loading: skeletons. Error: the existing error states. 404: `notFound()`-equivalent UI. 403: the locked/disabled reason.
- **Route pages** stay thin server components: metadata plus params. The screen becomes `"use client"` and fetches with hooks.
  - URL params such as run id and lease id are server ids (ULIDs); the screen shows `ref`/`code`.
- **Every action** that was `notWired`, `soon`, `later` or toast-only becomes a mutation, with pending, success and error states, 422 field mapping, and step-up where the server requires it.
- **Realtime:** extend `keysFor()` in `lib/realtime.ts` if you add keys. Poll as a fallback with `refetchInterval` while the job is busy.
- **Done for a file:** it no longer imports `@/lib/app/fixtures`, `@/lib/app/fx/*` or `@/lib/app/data`. `node scripts/check-layers.mjs` lists what remains.
- **No** tsc, eslint or next build mid-work; the conductor runs them at phase ends. Checking pages in the browser on :3000 is fine.
- **Server changes** (§6) belong to the server agent only.
- Don't kill processes you didn't start. Don't commit. Don't touch `.env*`.

## 13. Progress (conductor keeps this current)

- [x] P0 Foundations:
  - `lib/api/{client,upload,index}`, `lib/query`, `lib/auth/{session,step-up}`, `lib/realtime`, `proxy.ts`, SSE route, `/healthz`, `next.config` (rewrite, CSP, redirects)
  - deps (react-query, zod, jose, qrcode), package scripts, `.nvmrc`, layer check, Providers in `(app)/layout`
  - server Makefile `WEB_DIR` and `seed` loading `.env`
  - recorded contracts
  - verified: signed-out `/hub` → 307 `/sign-in`; sign-in through the `/api` proxy → 200; session OK
- [x] P1 Shell + identity (agent A). Done. Left open: click-through of the mutations; member removal UI; the server follow-ups listed below
- [x] P2 ECL wizard (agent B). Done. API run RUN-0014 went create → 4 uploads → validate → compute → needs-review (ECL 59,151,501.51). Left open: browser pass; N1–N3 waiting on the server; run detail payload is 1.6 MB (previews embedded)
- [x] P2 ECL results (agent C). Done. The fixture SampleBanner was removed; layer check clean. `tsconfig` gets allowImportingTsExtensions for the adapter tests
- [x] P3 ECL module (agent D). Done. N5 and C5 not needed. Left open: G1–G5 (exports paging, threshold versions, templates, compare movers, kind metadata)
- [x] P3 Leases (agent E). Done. Draft→submit verified via curl. Left open: browser pass; N6 shape fixed; G14–G17 (step-up on lock/post, checklist kind, payments total, seed books, decidedBy)
- [x] P4 Server gaps (agent F). Done: N1–N4, N6–N9, C1, C2, C4, G1–G17. Migrations 0008/0009 applied. api vitest 35 passed, worker tests 2 passed, `contracts/openapi.json` generated. Stack must be restarted (`make dev`) to load the worker changes
- [~] P4b Frontend alignment to the new server features (2 edit-only agents: ECL / shell+admin+leases) — running
- [x] P5b Em/en dashes converted (ranges and placeholders become "-", asides become ", ", titles use " · "). Admin Requests tab added (`/admin/requests`, GET and decide access requests); server hrefs point to it again.
- [x] P5 Verification: tsc, lint (0 errors), check:layers (345 files ok), adapter tests on freshly recorded contracts, production build, static UI→server route match (all ~150 calls), live GETs (69 ok plus compare, rate and access-requests), server tsc and vitest (35/35). Browser click-through skipped at the user's request.

### Server follow-ups found while wiring (sent to agent F)
- G1: exports cursor + failed + run/kind
- G2: threshold versions
- G3: seed templates
- G4: compare movers + new/derecognised
- G5: report kind meta
- G6: notification/attention hrefs to the new routes
- G7: invite skip reasons
- G8: activity from/to
- G9: trend range
- G10: seats
- G11: own security events
- G12: session ip/location
- G13: requireMfa visible to members
- G14: step-up on lease lock/reopen/post
- G15: CloseOut paymentsTotal
- G16: seeded lease books empty
- G17: decidedBy {id,name}
- C3 not needed (`timeoutHours`/`domains`)

### Integration risks to check at P5
- `lib/hooks/shell.ts` shares the raw-DTO keys `qk.ecl.dashboard`, `qk.ecl.quota` and `qk.leases.periods` with agents C/E. Every `queryFn` on a shared key must cache the same raw DTO.
- Duplicate template download helpers (`ecl-runs` vs `ecl-module`).
- `ModuleParts.SampleBanner` is still fixture-based (agent C is swapping it for `SampleRunBanner`).
