# Komputy dashboard: plan (P01–P18)

Status: **plan only**. Nothing gets built until you say go.

**Scope:** the signed-in app, covering the 18 reference images in `Build/Inspiration/Generated/Dashbaord/` (P01–P18 plus the two "Expected Credit Loss Dashboard" images, which are P08 populated and P09 empty).

**Out of scope:** P19 onwards (LGD walk-through, EAD, review, compute, results, run detail, compare, reports, setup, leases, admin, account, mobile). Links that lead there go to a "coming in the next flow" page that uses the same shell, so no link is dead.

**Where:** this project (`Build/project`), in a new `app/(app)` route group. It reuses the tokens, fonts, `cn`, `lib/api.ts` and the auth flow we just built. Sign-in already sends users to `NEXT_PUBLIC_APP_URL`; that will point here (`/hub`).

---

## 1. What the images agree on, and where they don't

### 1.1 The shared design (taken from P01 and P02, and the theme block in `DASHBOARD_PROMPTS.md`)

- **Frame:**
  - The page around the app is a cool grey-blue (`#D6DCE5`).
  - The content sits on a white sheet with 1px `#E4E7EC` lines.
  - Cells meet at `+` marks (`#9AA3AF`, 9px).
  - Hatched gutters run only down the outer left and right edges of the content.
- **Shape:**
  - Every corner is square.
  - Nothing has a drop shadow. Floating things (popovers, modals, tooltips, the bulk-action bar) use the hatched shadow offset 4px down and right. This is the `FloatingTag` shadow we already have.
- **Colour:**
  - The base palette is the site's: ink, blue `#2F5BEA` (hover `#2248C7`), blue-soft, wash, line, line-blue, mark.
  - **New for the app:**
    - text colours: body `#3B414B`, muted `#8A919C`;
    - surfaces: subtle fill `#F7F8FA`, tile `#111214`;
    - stage colours: Stage 1 `#12B76A`, Stage 2 `#F5A524` (amber, new), Stage 3 `#E5484D`, Offbooks `#8A919C`.
  - Each stage colour also gets a tint background and darker text, which the chips need.
- **Type:**
  - Page titles 28–32px, regular weight, tight tracking. Big numbers are light weight with tabular figures.
  - Mono is used for:
    - UPPERCASE section labels, each with a blue square bullet;
    - button labels;
    - IDs (`RUN-0142`, `LN-2025-COR-008`) and check codes (`EC-16`);
    - engine version, timestamps, sha hashes, table numbers and axis labels.
- **Icons:** Lucide at 1.5px stroke. On cards they sit inside 28–32px bordered squares.
- **Charts:**
  - lines 2.5px with round joins;
  - the comparison series dashed and lighter;
  - only 3 faint gridlines;
  - mono axis labels;
  - square bars at least 24px wide;
  - square legend markers;
  - tooltip: a sharp white card with the hatched shadow, plus a dashed vertical guide.

### 1.2 Where the images disagree, and the choice I'm making

The images were generated separately, so the shell drifts between them. Following one of them alone would make the screens look like different products. I'm making one canonical shell, based on **P03-b**, which is the closest to the theme block.

| Image | What it does differently | What we build |
| --- | --- | --- |
| ECL Dashboard (P08), ECL Dashboard (1) (P09) | Navy context panel, round avatar, teal accents | Same white shell as everywhere else; the layout of the content is kept exactly |
| P11 | Labelled "Firma", with Analytics and Data Connect nav items | Komputy, using our own nav; the content layout is kept (KPI row, trend chart, pending list, activity, close progress) |
| P15, P16, P17, P18 | "Zenith Bank", a hamburger menu, a purple logo tile, rounded segment pills | Kivu Commercial Bank, our shell, square segmented control |
| P10, P12, P13 | Context panel collapsed into the rail during the wizard (the P12 and P13 headers differ) | On every New Run screen the panel collapses to the rail, and the wizard header is the P13 one |
| P14 vs P15 | Black active segment vs blue outline | Ink-filled active cell (P01 cell 10, "segmented") |
| P01 | Number typo `RUN-0139` appears twice in P10 | Data comes from fixtures, so IDs are unique |

**Fonts:** HAL Matex for page titles and big numbers (it matches the site), **Geist Sans** for the dense UI text, Geist Mono for labels. Matex Book is too wide for 14px table text.

---

## 2. Routes

The path prefix is `/` inside `app/(app)`. Each route lists its reference image and what it must show.

| Route | Image | Content |
| --- | --- | --- |
| `/hub` | P03 (b) | Greeting header, 2FA banner, 2×2 product grid (ECL live with a stage bar, quota and a halftone bar art; IFRS 16 trial ended with building art; Credit Score and IFRS 17 marked SOON with gauge and shield art), setup checklist 4/6, "Needs your attention" list |
| `/hub?welcome=1` | P04 (left) | Welcome modal over the hub: hatched dim layer, 3 option rows, footer buttons, 1/3 pager |
| `/ecl/get-started` | P04 (right) | First-run page: 3-step strip, sample vs your-data choice, "What you'll need" (PD, LGD, EAD columns and template links) |
| `/home` | P11 | 4 KPI cards, ECL trend line (12M / 6M / 3M), "Pending your action" list, recent activity, close progress 3/6 |
| `/notifications` | P06 | Filters (All, Runs, Leases, Access, Workspace) with counts, Unread only toggle, LIVE marker, TODAY / YESTERDAY / EARLIER groups, row actions, preferences sheet (event × channel table, mute products, "saved automatically") |
| `/activity` | P07 | Filter strip (dates, person, service, action, search, LIVE), 14-row audit table, detail sheet (fields, before/after JSON, integrity hash, COPY LINK, VIEW RUN) |
| `/ecl` | ECL Dashboard (P08) | Header with LATEST BUNDLE and NEW RUN, Overview/Runs/Results tabs, hero total with metadata, 4 stage/recon KPIs, stacked bars across 8 runs, coverage line, waterfall, "What this run says", recent runs, needs attention with quota |
| `/ecl?state=empty` (and whenever there are no runs) | ECL Dashboard (1) (P09) | Empty hero with halftone bars, "What you'll need" 3 cells, "Set up first" 1/4 bar, validation info strip |
| `/ecl/runs` | P10 | Header with quota meter, tabs, filter strip (search, Status facet popover with counts, Year, Creator, active chip, CLEAR, density, columns, EXPORT), failure banner, 9-row table with checkboxes and sort, row ⋮ menu, bulk bar, pagination |
| `/ecl/runs/new` | P12 | Wizard header (back, title, ENGINE tag, DRAFT · AUTOSAVED), macro stepper 1–4, sub-stepper 0 DETAILS, run details form, "This run" side cell, footer |
| `/ecl/runs/new/pd` | P13, P14, P15, P16, P17 | One page with 4 states, picked by fixture or query `?pd=checking|review|blocking`: <br>• **checking** (P13): drop zone in drag state, file rows (ready, uploading, queued), checking panel with timer and step list, continue disabled with tooltip <br>• **review** (P14): summary strip, segment control, tabs Checks / Loans / PD term structure, check groups, engine note, accept box <br>• the PD term structure tab (P15 observed, P16 final): step bar, heatmap with tooltip, cure and history stats, stage flow, loan preview / cumulative PD curves, marginal sparklines, powers slider and matrix, 897-row table <br>• **blocking** (P17): red strip, inline fix "Use column Stage as Staging · APPLY & RECHECK", month coverage pills, affected rows sheet |
| `/ecl/runs/new/lgd` | P18 | Provisional note, tabs (Checks, Collateral parameters, Loans & Step 1 *stub*, Exceptions), parameters table with haircut bars, coverage meter, LG checks list, accept box, back/continue |
| `/ecl/runs/new/ead`, `/ecl/results`, `/ecl/compare`, `/ecl/reports`, `/ecl/setup`, `/ecl/runs/[id]`, `/leases/*`, `/admin`, `/account` | none (P19+) | "Coming in the next flow" screen in the shell, so links never 404 |

**Global overlays, on every page:**

- **Command palette** (P05): `⌘K`, groups ACTIONS / RUNS / PAGES, keyboard navigation, `12 RESULTS`.
- **User menu** (P05): profile, OWNER chip, appearance switch (Light / Dark / System), workspace switch, sign out.
- **Keyboard shortcuts:** `⌘K`, `/`, `G H`, `G R`, `N`. A hint panel appears on `?`.
- **Notification bell** with the unread count.

**Dark mode:** the user menu has the switch, but only the light theme is designed. The switch is shown, and Dark is disabled with a "soon" tooltip (`shortcut`).

---

## 3. Building blocks (atoms → molecules → organisms)

Everything lives in `components/app/` so it never mixes with the site.

### Atoms (taken from P01)

- `Button`: primary, secondary, ghost, danger, icon (32px), loading, disabled with a reason tooltip.
- `Input`, `SearchInput` (with a `/` or `⌘K` key hint), `Select`, `DateField`, `Textarea` (with a character counter), `NumberStepper`, `Checkbox`, `Radio`, `Switch` (square knob).
- `StatusChip`: one map covering the 11 run states, PASS / REVIEW / BLOCK, Stage 1–3 and Offbooks, ACTIVE / TRIAL ENDED / SOON.
- `Money` (currency in small muted text, tabular figures), `Compact` (USD 31.5M), `Delta` (▲ green / ▼ red, in pts or %), `MonoId` (with a copy button), `EngineTag`, `Kbd`.
- `Label` (mono with a square bullet), `IconBox`, `Avatar` (square, with initials), `Skeleton`, `Spinner` (the square-blocks spinner from P13), `ProgressBar` (thin; plus a segmented quota meter).

### Molecules

- `KpiCard` (both P01 variants), `Banner` (info / danger / success / warning, closable), `SummaryStrip` (amber / green / red).
- `Tabs` (underline style, with counts), `Segmented`, `FilterChip`, `FacetMenu` (checkbox list with counts), `DensityToggle`.
- `MacroStepper`, `SubStepper`, `DatasetHeader`, `Dropzone` (idle / drag / compact "drop to replace").
- `FileRow` (ready / uploading / queued / error, with REPLACE and DOWNLOAD ERRORS).
- `CheckRow` and `CheckGroup` (collapsible, with an "N more passed" fold), `AcceptBox`.
- `ListRow`: one component with three variants (notification, activity, member).
- `Popover`, `Menu` (with shortcut hints), `Tooltip`, `ConfirmModal`, `Sheet` (slides in from the right).
- `Pagination`, `EmptyState`, `BulkBar`, `Halftone` (the dotted art: bars, building, gauge, shield; generated as SVG by a script, like `terrain.mjs`).

### Charts (P02, all hand-written SVG drawn with `d3-scale` and `d3-shape`)

`LineChart` (current vs previous period, hover guide), `StackedBars` (with a selected column), `GhostBars` (one highlighted bar), `SegmentBar`, `Gauge` (18 blocks), `Donut`, `Heatmap` (transition matrix), `CurveChart` (cumulative PD with a 12-month window), `Waterfall`, `HBar`, `Sparkline` / `MiniBars`, `StageMix`, `EquationTiles`, `Sankey` (the stage-flow diagram).

All of them share:

- one hover tooltip;
- keyboard focus on each data point;
- a hidden `<table>` copy of the data for screen readers;
- grow-in motion that is off under reduced motion.

### Organisms

- **Shell:**
  - the icon rail (60px);
  - the context panel (232px, collapsible);
  - the top bar (56px);
  - the banner stack.
- `CommandPalette`, `UserMenu`, `NotificationsPanel`, `PreferencesSheet`, `ActivityTable` with `EventSheet`, `WelcomeModal`.
- `ProductCard` (4 variants), `SetupChecklist`, `AttentionList`.
- `RunsTable` with `RowMenu` and `BulkBar`.
- `RunWizard`: header, steppers and footer.
- `PdPanel` and `LgdPanel`, each with its state switch.

---

## 4. Data and behaviour

The brief says design first; the backend comes later. So:

- **Fixtures:** `lib/app/fixtures/*.ts` holds believable, consistent data:
  - Kivu Commercial Bank, Aline Mugisha, Jean Habimana, Eric Uwase, Patrick Nkurunziza;
  - runs 0134–0142;
  - the PD matrix values from P15 and the 897-row term structure from P16, generated by a small seeded function that also checks the rows add up.
- **One data seam:** `lib/app/data.ts` exports a typed function per screen (`getHub()`, `getEclDashboard()`, `getRuns(filters)`, …).
  - Each one currently returns fixtures.
  - Each is named after its real endpoint, so connecting the API later is a one-line change per function:

    | Function | Endpoint |
    | --- | --- |
    | `getEclDashboard` | `GET /api/ecl/dashboard` |
    | `getRuns` | `GET /api/ecl/runs` |
    | `getQuota` | `GET /api/ecl/quota` |
    | `getPdPreview` | `GET /api/ecl/runs/:id/pd-preview` |
    | notifications | `/api/notifications/*` |
    | activity | `/api/activity` |
    | hub attention list | `/api/workspaces/current/attention` |
    | hub product cards | `/api/entitlements/services` |
- **Works for real in the browser (UI state only):**
  - palette search and keyboard;
  - filters, sort, density, selection and the bulk bar;
  - tabs, segments, collapsible groups, sheets, modals, menus;
  - wizard steps with an autosave label;
  - drag-and-drop with a fake upload that animates the progress;
  - the accept checkbox, which enables Continue;
  - the powers slider, which updates the matrix;
  - the notification "Unread only" filter and mark-all-read;
  - the preference checkboxes.
- **Not wired:** actual uploads, compute, sign-off and exports. Those buttons show a toast saying "Connects to the API in the next step".
- **Auth guard:** none for now. Pages render with fixtures, so you can review them without the API running. `shortcut: no session check, add a proxy/session gate when connecting the API`.

---

## 5. Motion (GSAP and Tailwind only, all off under reduced motion)

- Page content fades and rises 8px on route change, once per page.
- Charts draw in: lines trace along their path, bars grow from the baseline (0.6s, expo.out), numbers count up.
- Overlays (popovers, palette, modals) scale in from 0.98 with a fade (150ms). Sheets slide in from the right (240ms).
- Progress bars and the checking spinner run continuously.
- Tables, rows and keyboard actions get no motion. Dense working screens stay still (rule from the `emil-design-eng` skill).

---

## 6. How the work is split (agents + conductor)

| Agent | Builds | Images |
| --- | --- | --- |
| **F: Foundation** (goes first; the others wait for it) | App tokens, fonts, every atom and molecule, the shell, palette, user menu, `/app-kit` page showing P01 and P02 side by side for review | P01, P02, P05 |
| **C: Charts** (runs alongside F) | Every chart in §3, plus a `/app-kit/charts` page | P02 |
| **W: Workspace** | `/hub`, welcome modal, `/ecl/get-started`, `/home`, `/notifications`, `/activity` | P03, P04, P06, P07, P11 |
| **E: ECL** | `/ecl` (populated and empty), `/ecl/runs` | P08, P09, P10 |
| **N: New run** | Wizard and the details, PD (4 states) and LGD screens | P12–P18 |
| **Conductor (me)** | Fixtures and the data seam (before W, E and N start), the placeholder pages, reviewing every screen against its image at 1440, 1280 and 1024 px, sending fixes back, final `tsc`, `eslint` and `next build` | all |

**Order:**

1. Conductor fixtures, with F and C in parallel. Each runs about a third of the total.
2. Then W, E and N in parallel.
3. Then my review loop. Each agent screenshots its pages next to the reference image (the `shot.mjs` tool we already use) and fixes what differs before handing back.

---

## 7. Quality bar (I check every screen against this)

1. Laid side by side with its reference image, the layout, content and states match. Only the shell differences listed in §1.2 are allowed.
2. No horizontal scroll at 1024px or wider. Below 1024px the context panel becomes a drawer. Phone layouts are P43–P44 and come later.
3. Every interactive part works from the keyboard and has visible focus. Menus, tabs and dialogs follow the ARIA patterns. Targets are at least 32px (dense app; 44px is for touch).
4. No console errors. `tsc`, `eslint` and `next build` all pass.
5. All numbers come from the fixtures, so the same value matches everywhere it appears (for example, USD 12,846,210.55 on the hub, home, ECL page and runs list).

## 8. New dependencies (each justified)

- `d3-scale` and `d3-shape` (small): chart scales and smooth curves. Writing a monotone curve by hand is error-prone.
- `@radix-ui/react-{dialog,popover,dropdown-menu,tooltip}`: accessible overlays with focus trapping. These are headless, so the look stays ours.
- `cmdk`: the command palette's filtering and keyboard navigation.
- `@tanstack/react-table`: sort, select and pagination across 6 tables.

Not added: a chart library (it would fight the square, sharp look) and a UI kit.

## 9. Risks and open points

- **Turbopack dev crash:** the auto-restart loop stays in place while we work.
- **Fonts:** Geist Sans is free. The HAL Matex licence point from the site still applies.
- **Shell normalisation (§1.2):** if you'd rather keep the navy panel from the two ECL Dashboard images, say so before go. It changes the shell everywhere.
- **Large PD table:** the 897-row table is paged at 20 rows, not virtualised. `shortcut: paged only, virtualise if real data exceeds ~5k rows`.

## Batch 2 — P19–P44 (references: Inspiration/Generated/Dashbaord/P19-…P44-*.png; prompts + attachments: Inspiration/Dashboard/Prompts/Pxx/)
| Agent | Screens | Routes |
|---|---|---|
| A wizard | P19 LGD loan collateral, P20 EAD reconciliation, P21 EAD run, P22 run review, P23 compute | /ecl/runs/new/lgd?loan=, /ecl/runs/new/ead(?step=), /ecl/runs/new/review, /ecl/runs/new/compute |
| B run | P24 results, P25 segment, P26 loan drill-down, P27 run detail, P28 sign-off modal, P29 exceptions, P30 audit/inputs/methodology, P43/P44 mobile of these | /ecl/runs/[id], /results, /results/[segment], /results/loans/[loan], /exceptions, /audit, ?signoff=1 |
| C module | P31 compare, P32 reports, P33 setup, P34 sample banner + locked leases | /ecl/compare, /ecl/reports, /ecl/setup, /locked/leases |
| D leases | P35–P39 | /leases, /leases/register, /leases/new, /leases/[id], /leases/close |
| E admin | P41 members, P42 security, shell mobile nav (P43/P44) | /admin/members, /account/security |
Fixtures per area: lib/app/fx/{wizard,run,module,leases,admin}.ts (data getters in same file, comment the endpoint). P40 = sign-in, already built.
