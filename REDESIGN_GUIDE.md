# Komputy redesign guide (for every agent)

Goal: rebuild every Komputy dashboard, auth and onboarding screen with the Template1 (dub) design system.
**Same screens, same layout, same content and order** as today; **new look**: dub's theme (white surfaces,
neutral greys, Inter body / Satoshi display, semantic tokens) with the violet **brand** accent. Polished like
app.dub.co: calm, dense, crisp borders, rounded-xl cards, subtle shadows, small 13-14px UI text.

## Reference (read-only)
- Old app: `_reference/old-src/` (pages in `app/`, components in `components/{atoms,molecules,organisms}`,
  old hooks in `hooks/`). For every page you own: read the old page and every component it renders, then rebuild
  it so the **structure, sections, copy, columns, tabs, empty states and actions are all present**. Nothing missing.
- Design system source of truth: `/home/moses/Desktop/Coding/Development/Template/Template1` (its gallery shows
  usage: `demo/registry/*.tsx`). Its library is already copied into `src/components/{ui,composed,charts,effects,icons,blocks}`,
  `src/hooks`, `src/lib/utils.ts` (`cn`).

## Rules
1. **Replace, never port.** Write new files with Write. Do not copy old JSX/classes. Old atoms/molecules map to
   Template1: Button→ui/button (variants primary|secondary|outline|brand|danger), Input/Textarea/Label/Checkbox/
   Switch/RadioGroup/Select/Slider/Badge/Avatar/Kbd/Skeleton/Tooltip/Popover/Modal/Sheet→ui/*, StatusPill→
   `komputy/shared/tone-badge` (ToneBadge) or ui/status-badge, Tabs→ui/tab-select or blocks/app-shell/page-nav-tabs,
   DataTable→composed/table, FilterBar→composed/filter, Combobox/DatePicker/FileDropzone(file-upload)/Pagination
   (pagination-controls)/CardSelector/TruncatedList/Timestamp(timestamp-tooltip)→composed/*, StatCard/Banner/
   SettingsSection/ActivityFeed/TopList/AnalyticsPanel→blocks/dashboard/*, Modals→blocks/modals/*, empty states→
   composed/empty-state or blocks/shared/animated-empty-state, toasts→`sonner` toast(), Progress→ui/progress-bar|progress-circle,
   charts→components/charts (TimeSeriesChart, Areas, Bars, FunnelChart, MiniAreaChart). Icons: lucide-react or
   components/icons/nucleo. Never import barrels (`index.ts`); import the exact file.
2. **Brand colour.** Use `brand-*` (violet, Tailwind keys brand-50…950, `bg-brand`) for: primary CTAs on auth/onboarding
   (`variant="brand"`), active/selected states, focus accents, progress, chart series 1, highlights. Everything
   else neutral like dub (`bg-bg-default`, `bg-bg-muted`, `text-content-emphasis|default|subtle`, `border-border-subtle`).
   Light theme only. No dark-mode switch.
3. **Tailwind only.** No new .css files, no `<style>`. Inline style only for computed values.
4. **No backend, no Next server features.** No `"use server"`, no Server Actions, no route handlers, no `cookies()`,
   `headers()`, `forbidden()`, `unauthorized()`, no `server-only`. Pages may be server components that just render a
   client component; any interactivity lives in `"use client"` files. Data: `@/data/mock` (getters) and
   `@/data/mock/*`, `@/data/*`, `@/lib/*` pure helpers, `@/types/*`. Session/workspace/role/onboarding: `useSession()`
   from `@/mock/session`. Mutations: local React state (+ `toast.success(...)`). Missing demo data: add it to a new
   file you own under `src/mock/<area>.ts`, realistic (Rwandan banks/lessors, RWF/USD amounts, like the old mocks).
   Next.js 16: page `params`/`searchParams` are Promises (`const { tab } = await params`). Use `next/link` for links.
5. **Copy rule (CI):** no em dash or en dash characters anywhere. Product name is "Komputy"; "ECL" only for the IFRS 9 module.
6. **Atomic layout of new code:** `src/components/komputy/<area>/` (organisms per screen section, small molecules
   alongside). Only shared things go in `komputy/shared/` (conductor + shell agent). Imports flow downward only.
7. **Ownership.** Edit only the routes/folders in your brief. Do not touch package.json, configs, `src/styles`,
   `src/components/{ui,composed,charts,effects,icons,blocks}`, or another agent's files. If you need a shared
   piece, build it inside your own folder.
8. **No verification runs.** Don't run tsc, eslint, next build/dev or screenshots. The conductor verifies once at the end.
   Write carefully typed code: read the Template1 component's props before using it.
9. Accessibility: labels on inputs, aria on icon buttons, keyboard reachable menus (Radix gives this).

Final report: files written, any old feature you could not reproduce (be honest), anything you need from the conductor.
