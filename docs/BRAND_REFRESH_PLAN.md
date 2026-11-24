# Komputy brand refresh plan: Platform Blueprint v1.0 look, Product Hub

Source: the "Komputy Platform Blueprint (v1.0)" board. In scope: the visual theme (colours, type, shape, logo),
the landing page hero, and the signed in experience around a **Product Hub** for multi product and single
product institutions. Out of scope for now (they already work): subscription and access logic, system
architecture, data model, the calculation engine and every product's own screens and behaviour.

One theme only (no light or dark mode): navy, teal and mint on soft white. The navy sidebar is part of the
theme, not a dark mode.

## 1. Where the design system stands today

| Layer              | Today                                                                                                                                                          | Size         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Tokens             | `src/app/globals.css`: soft grey light palette, ink primary, blue accent, radii 10 / 14 / 16 px, pill buttons, soft shadows                                    | one `:root`  |
| Type               | Google Sans (UI), Google Sans Code (numbers, codes), Coustard (display accents), self hosted woff2                                                             | 3 faces      |
| Atoms              | Button, Badge, StatusPill, Input, Select, Checkbox, Switch, Slider, Avatar, Logo, MonoId, Money, HeroGradient...                                               | 32           |
| Molecules          | Field, Overlays (popover, dropdown, tooltip), Tabs, Stepper, CardSelector, Banner, StatCard, Pagination...                                                     | 26           |
| Organisms          | AppShell, Sidebar, TopBar, MobileNav, PageHeader, DataTable, Modal, CommandPalette, Toaster, charts, marketing sections, home, ecl, leases, admin, platform... | 35 + folders |
| Usage              | `rounded-panel` 176, `rounded-full` 166, `rounded-card` 61: shape changes flow from the tokens                                                                 |              |
| Signed in landing  | `/home`: service cards for ECL and Leases, attention list, activity feed                                                                                       |              |
| Services catalogue | `src/lib/services.ts`: ECL (IFRS 9), Leases (IFRS 16), Lease Planning, Tax (IAS 12), Document Intelligence, ERP Connect                                        | 6            |
| Navigation         | `src/lib/nav.ts`: Home, ECL (6 pages), Leases (9 pages), Tax (soon); footer Activity, Admin, Help                                                              |              |

## 2. The new theme

### 2.1 Colours (from the board's Brand Colors)

| Token                    | Value                                                                                              | Use                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `--navy-900` (Primary)   | `#0B2D4D`                                                                                          | primary buttons, headings, sidebar background, logo ink     |
| `--teal-700` (Teal)      | `#0F766E`                                                                                          | links, active states, focus, selected rows, charts series 1 |
| `--teal-500` (Accent)    | `#14B8A6`                                                                                          | highlights, icons, progress, active dot, chart series 2     |
| `--mint-50` (Background) | `#E6F7F5`                                                                                          | page background tint, Active pills, hover on light surfaces |
| canvas                   | `#F4FAF9`                                                                                          | page background (mint tinted off white, not glaring)        |
| raised                   | `#FFFFFF`                                                                                          | cards, panels, menus, dialogs on the tinted canvas          |
| text                     | `#0B2D4D` headings, `#24425E` body, `#506A80` muted, `#5E7689` subtle                              | all at WCAG AA                                              |
| lines                    | `#D5E6E4` and `#B9D3D0`                                                                            | borders and dividers in the teal family                     |
| sidebar                  | `#0B2D4D` with `#FFFFFF` active text, `#B7C8D6` items, `#14B8A6` active marker, `#123B60` hover    |                                                             |
| signals                  | positive `#0F766E`, warning `#8A6100`, negative `#B42318`, info `#0B5394`, each on a matching tint | AA on tints                                                 |
| charts                   | teal `#0F766E`, accent `#14B8A6`, navy `#0B2D4D`, sky `#3B82C4`, amber `#C98A00`, rose `#C2410C`   | 3:1 on canvas                                               |

`scripts/contrast-check.mjs` is extended to the new pairs (including white and grey text on the navy sidebar)
and keeps failing CI on anything under AA.

### 2.2 Type

**Inter** replaces Google Sans everywhere (headings, body, UI), self hosted as woff2 (400, 500, 600) so builds
never fetch fonts. Numbers keep tabular figures (`font-variant-numeric: tabular-nums`). Codes and IDs keep a
monospace (Google Sans Code stays only for those). Coustard is removed.

### 2.3 Shape and depth

Softer, rounder, like the board: inputs 12 px, cards 16 px, panels 20 px, buttons stay fully rounded (pill),
pills and chips fully rounded. Cards get a 1 px mint tinted border plus a soft navy tinted shadow; product cards
get a subtle top to bottom mint gradient as on the board.

### 2.4 Key components (from the board's Key UI Components)

| Component        | Look                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Primary button   | navy fill, white text, pill                                                                                                     |
| Secondary button | white fill, navy 1 px border, navy text, pill                                                                                   |
| Active pill      | mint fill, teal text, teal dot                                                                                                  |
| Locked pill      | light grey fill, grey text, lock icon                                                                                           |
| Product card     | white card, product icon in teal, standard (IFRS 9) as title, product name below, short description, status pill, "Open" action |

### 2.5 Logo

The board's logo: a teal and navy emblem (stacked bars inside an orbit ring) beside the "Komputy" wordmark in
navy. It replaces the current three bar mark in the header, sidebar, sign in pages, favicon and app icons,
share card and emails. **Best source: the original logo file (SVG, or a PNG of at least 1024 px).** Without it I
draw a clean vector version of the emblem from the board.

## 3. Signed in experience: the Product Hub

### 3.1 Products (the board's Product Suite v1.0)

| Product                                        | Status today | On the hub                           |
| ---------------------------------------------- | ------------ | ------------------------------------ |
| IFRS 9, Expected Credit Loss (ECL)             | live         | opens `/ecl`                         |
| IFRS 16, Lease Accounting                      | live         | opens `/leases`                      |
| Credit Score Modeling, Credit Risk and Scoring | not built    | "Coming soon" card, request interest |
| IFRS 17, Insurance Contracts                   | not built    | "Coming soon" card, request interest |

The catalogue becomes these four (`src/lib/services.ts`). Lease Planning, Tax Provision, Document
Intelligence and ERP Connect leave the catalogue and the menus (their locked pages and links go with them).

### 3.2 The hub page (`/hub`, the new landing after sign in; `/home` redirects to it)

- Header: "Welcome, {institution}" with "Your institution workspace" below, bell and the user's initials menu.
- **Multi product institution** (two or more products it subscribes to): "Your products" grid of product cards
  (2 per row on desktop, 1 on phone), each with its Active or Trial pill and Open.
- **Single product institution**: "Your product" with one wide card for that product and Open.
- Products the institution does not have yet: a quieter "More from Komputy" row underneath with Locked or Coming
  soon pills and a Request access action (existing request flow).
- What a person sees also follows their role per product (already enforced): a product they have no role in
  is shown as Locked with "Ask your administrator".
- The existing attention list and recent activity move under the product cards.

### 3.3 Navigation (as on the board)

Workspace sidebar, navy: **Product Hub**, **Users & Access** (`/admin/members`), **Subscriptions**
(`/admin/services`), **Settings** (`/admin/profile`), **Audit Logs** (`/admin/audit-log`), then Help. Inside a
product, the sidebar shows that product's pages (ECL: Overview, Runs, New run, Results, Reports, Setup) under the
product name, with "Product Hub" at the top to go back. Staff console (`/platform`) gets the same navy styling.

## 4. Landing page

Only the hero and header change, everything below stays (restyled by the new theme):

- Header: logo, Products menu (the four products), Pricing, Security, Updates, Sign in, **Book a Demo**
  (primary). (The board's "Solutions" and "Resources" have no pages yet; Updates and Security stay in their place.)
- Hero, left aligned with a product screen on the right as on the board:
  eyebrow "FINANCIAL OPERATIONS, SIMPLIFIED"; headline "More time for impact. Less time on complexity.";
  text "Automate complex calculations, simplify reporting and manage key financial processes in one secure
  platform."; buttons **Book a Demo** (primary, to the contact form with topic demo) and **Explore Products**
  (secondary, to the products section). The live product window is restyled in the new theme.
- Footer: "Powered by FSC (Rwanda) Limited".

## 5. Work plan (each step checked before the next)

| Step | Work                                                                                                                                                                       | Check                                                           |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| B1   | Tokens: palette, sidebar tokens, radii, shadows, chart colours; contrast script extended                                                                                   | contrast check passes; build                                    |
| B2   | Type: Inter (self hosted), mono kept for codes, Coustard removed                                                                                                           | build; text renders without layout shift                        |
| B3   | Atoms and molecules: Button (primary, secondary, ghost, danger), StatusPill (Active, Trial, Locked, Coming soon), Badge, inputs, Tabs, Stepper, Switch, Checkbox, Overlays | component review page `/dev/ui` screenshots                     |
| B4   | Logo: emblem and wordmark component; favicon, app icons, manifest, share card, email header                                                                                | images reviewed                                                 |
| B5   | Shell: navy Sidebar with the board's items, TopBar "Welcome, {institution}", MobileNav, WorkspaceSwitcher, UserMenu                                                        | screenshots desktop and phone                                   |
| B6   | Product catalogue to four products; menus, locked pages and copy updated                                                                                                   | text guard; no links to removed products                        |
| B7   | Product Hub page: multi and single product layouts, More from Komputy, role aware Locked; `/home` redirects                                                                | both layouts with seeded workspaces (two products, one product) |
| B8   | Landing header and hero; footer line                                                                                                                                       | screenshots desktop, tablet, phone                              |
| B9   | Product screens and admin, platform pages restyled through the tokens; fix any spot that hard codes a colour                                                               | screenshots of every main screen                                |
| B10  | Emails and email preview in the new palette and logo                                                                                                                       | rendered emails reviewed                                        |
| B11  | Full check (types, lint, unit tests, build), contrast and light guards, text guard in the browser, the three e2e suites; then commit and push                              | all green                                                       |

## 6. Decisions I need

| #   | Question                                                                                                | Default if you say go                                                   |
| --- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| D1  | The logo file                                                                                           | Send the original (SVG or large PNG); otherwise I redraw it as a vector |
| D2  | Products not subscribed: show them on the hub as Locked or Coming soon (sales opportunity) or hide them | Show them in a quieter "More from Komputy" row                          |
| D3  | Lease Planning, Tax Provision, Document Intelligence, ERP Connect                                       | Removed from the catalogue (the board lists four products)              |
| D4  | "Powered by FSC (Rwanda) Limited"                                                                       | In the footer of the website and the sign in pages                      |
| D5  | Credit Score Modeling and IFRS 17                                                                       | "Coming soon" cards with Request interest, no product screens yet       |
