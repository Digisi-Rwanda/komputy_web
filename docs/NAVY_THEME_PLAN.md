# Navy theme plan: Komputy Navy as the dominant colour

Status: plan only, waiting for the go ahead. Nothing here is implemented or pushed.

## 1. What changes and why

Today the page is mostly white (`canvas #F4FAF9`, cards `#FFFFFF`) and navy is used only for buttons, headings and
the app sidebar. The request is to swap that: **navy is the ground everywhere**, white becomes the text colour, and
teal is the accent that stands out on navy. This is the colour already used in the app sidebar and the product
window in the hero.

**The colour's name is Komputy Navy**, a deep midnight navy blue: `#0B2D4D` (hue 209°, saturation 75%,
lightness 17%). It is the board's Primary colour.

This is still **one theme**. It is not a dark mode and there is no switch. Navy simply becomes the brand ground.
The font, layout, product logic, subscriptions and data stay the same.

## 2. Today vs after

| Role                          | Today (white dominant)             | After (navy dominant)                                                                                                  |
| ----------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Page background (`canvas`)    | `#F4FAF9` mint white               | `#0B2D4D` Komputy Navy                                                                                                 |
| Deeper bands (`canvas-deep`)  | mint                               | `#082440` navy 950 (footer, trust strip, alternating sections)                                                         |
| Cards and panels (`raised`)   | `#FFFFFF`                          | `#0F3557` navy 850, 1 px line, a lighter top edge                                                                      |
| Inputs and chips (`surface`)  | `#EEF5F4`                          | `#123B60` navy 800                                                                                                     |
| Hover                         | `#E3EFED`                          | `#1A4670`                                                                                                              |
| Pressed / selected row        | `#D5E6E4`                          | `#24527D`                                                                                                              |
| App sidebar                   | `#0B2D4D`                          | `#071F36` navy 975 (one step darker than the page)                                                                     |
| Headings (`fg`)               | navy                               | `#FFFFFF`                                                                                                              |
| Body text                     | `#24425E`                          | `#DCE7EF`                                                                                                              |
| Muted / subtle text           | `#46607A` / `#53697C`              | `#BCCBD8` / `#A9BCCC`                                                                                                  |
| Lines                         | `#D5E6E4` / `#B9D3D0`              | `#1F4A72` / `#2E5C86`                                                                                                  |
| Primary button                | navy fill, white text              | **teal `#14B8A6` fill, navy text**; hover `#2DD4BF`                                                                    |
| Secondary button              | white fill, navy border            | transparent, white 1 px border, white text; hover `#123B60`                                                            |
| Links / accent / focus        | `#0F766E`                          | `#5FD8C9` links, `#14B8A6` accent and focus ring                                                                       |
| Positive / warning / negative | teal / amber / red on light tints  | `#5FD8C9` / `#F2C94C` / `#FF8A80` on dark tints                                                                        |
| Info                          | `#0B5394`                          | `#8EC5FF`                                                                                                              |
| Charts (6 series)             | teal, teal, navy, red, blue, amber | `#14B8A6`, `#5FD8C9`, `#8EC5FF`, `#FF8A80`, `#F2C94C`, `#C4B5FD`                                                       |
| ECL stages 1 / 2 / 3          | positive / warning / negative      | the same roles with the new signal colours                                                                             |
| Shadows                       | soft navy shadows                  | almost invisible on navy: depth comes from the lighter `raised` colour and borders; overlays get a black shadow at 40% |
| Dialog scrim                  | navy 45%                           | `#020C17` at 60%                                                                                                       |
| Skeleton loading              | mint shimmer                       | `#123B60` with a `#1A4670` shine                                                                                       |

All of these values come from the sidebar colours already in `.theme-navy`, which pass contrast today (103 of 103
pairs). The new pairs (teal button text, signal tints, charts) are checked by the contrast script before anything
ships.

## 3. Where it applies (decision N1)

| Area                                                 | After                                                                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Website (landing, pricing, security, updates, legal) | navy                                                                                                  |
| Sign in, sign up and other auth pages                | navy                                                                                                  |
| App (Product Hub, ECL, Leases, admin, account)       | navy page, darker navy sidebar, navy cards                                                            |
| Staff console (`/platform`)                          | navy (same as the app)                                                                                |
| Data-heavy views (tables, PD matrix, reports)        | stay on navy cards, with row stripes `#0F3557` / `#123B60` and white figures                          |
| Printed reports, PDF and Excel exports               | **stay white** (`@media print` restores the light colours, so paper and audit files never print navy) |
| Emails                                               | **stay white** with a navy header band (many email clients break dark backgrounds)                    |
| Share images (Open Graph)                            | switch to navy with a white headline                                                                  |

## 4. Work, file by file

### N-1 Tokens (`src/app/globals.css`)

- Move the values from the `.theme-navy` block into `:root` and fill in every token it doesn't cover yet: canvas-deep,
  primary pair, secondary pair, signals and tints, charts, stages, skeleton, scrim, selected, `neutral-tint`,
  `fg-inverse` (becomes navy, used on teal and white surfaces).
- `.theme-navy` becomes `.theme-sidebar`: only the darker sidebar ground and its hover and active colours.
- Add `color-scheme: dark` to `:root` so scrollbars, date pickers, selects and autofill draw in dark colours.
- `@media print`: restore the light palette as token overrides, not just `body { background:#fff }`, so tables and
  charts print correctly.
- Shadows `--elev-panel` / `--elev-overlay`: switch to a black shadow and a 1 px lighter top border for depth.

### N-2 Guards and checks

- `scripts/contrast-check.mjs`: check the new `:root`, the sidebar, the teal button (navy on teal), each signal on its
  tint, the charts on canvas and raised, and the print palette.
- CI "Light only guard" becomes a **"One theme guard"**: still blocks `data-theme`, `prefers-color-scheme`,
  `toggleTheme` and `ThemeToggle`, and allows `color-scheme: dark` in `globals.css`.
- Update `docs/LIGHT_ONLY_PLAN.md` to say the single theme is navy.

### N-3 Components with hard-coded colours (found by scanning)

| File                                                                                                  | Fix                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `atoms/Switch.tsx`, `atoms/Slider.tsx` (`bg-white` thumb)                                             | keep the white thumb, add a navy ring so it reads on teal and navy tracks                                                                                    |
| `account/SecurityPanel.tsx` (QR code)                                                                 | **keep a white tile** behind the QR code, or phones can't scan it                                                                                            |
| `atoms/Logo.tsx`                                                                                      | the wordmark already uses the current colour (turns white); the navy emblem tile gets a teal-to-navy gradient with a light edge so it doesn't vanish on navy |
| `atoms/HeroGradient.tsx`                                                                              | teal and blue glow (`rgb(20 184 166 / .25)`, `rgb(142 197 255 / .15)`) instead of the mint wash                                                              |
| `marketing/PageHero.tsx`, `marketing/Pricing.tsx`, `onboarding/WelcomeModal.tsx`, `(auth)/layout.tsx` | turn the glows into teal on navy                                                                                                                             |
| `.bg-blueprint` grid lines and `.grain`                                                               | white at 6% instead of mint lines                                                                                                                            |
| `marketing/ProductWindow.tsx`                                                                         | window frame `#0F3557`, inner sidebar `#071F36`, white content area kept as a light "screen" for contrast against the page (decision N3)                     |
| `app/dev/ui/page.tsx`                                                                                 | `text-white` becomes `text-fg-inverse`                                                                                                                       |
| `manifest.ts`, `layout.tsx` viewport                                                                  | `theme_color` and `background_color` `#0B2D4D`                                                                                                               |
| `opengraph-image.tsx`, `twitter-image.tsx`                                                            | navy background, white headline, teal eyebrow                                                                                                                |

### N-4 Atoms and molecules (one pass, checked on `/dev/ui`)

Button (teal primary, outline secondary, ghost, danger), StatusPill and Badge tints, inputs (navy 800 fill,
`#2E5C86` border, teal focus), Select and Combobox menus, Checkbox and Radio (teal checked with navy tick),
Tabs (teal underline), Stepper, Tooltip (white on `#071F36`), Toaster, Modal and Drawer (`raised` navy with scrim),
DataTable (stripes, sticky header `#123B60`, selected row `#24527D`), Pagination, ProgressBar (teal on `#1A4670`),
Skeleton, Avatar, Kbd, MonoId, CopyButton, DatePicker.

### N-5 Charts

StackedBars, StageDonut, TimeSeries, Waterfall, PdMatrix and Sparkline: series from the new chart tokens; axis
labels `#A9BCCC`; grid lines `#1F4A72`; tooltips navy 975. The PD matrix heatmap uses a teal-to-coral ramp tuned for
navy (low values must stay visible).

### N-6 Shell

AppShell, TopBar (navy page colour, bottom line `#1F4A72`), Sidebar (`.theme-sidebar`, darker), MobileNav drawer,
WorkspaceSwitcher, UserMenu, CommandPalette, NotificationBell and the banner stack (warning banner amber on dark tint).

### N-7 Website and auth

MarketingHeader (navy; "Book a Demo" in teal), Hero, trust strip and sections alternating `canvas` and
`canvas-deep`, LandingServices cards, Pricing plans (the recommended plan gets a teal border), FAQ, Testimonials, CTA
band, MarketingFooter (`canvas-deep`), contact form, legal pages (long text: body colour `#DCE7EF`, 70 character
lines), auth card on `raised` navy.

### N-8 Product screens

ECL (overview, runs, new run wizard, results, reports, setup) and Leases (register, inbox, journals, close, imports,
reports), admin, account and platform: these pick up the tokens; this step fixes only what still looks wrong in
screenshots.

### N-9 Print and exports

Report pages print white (print tokens from N-1). Check that the ECL report and the lease schedule print preview are
black on white. PDF and Excel exports come from the server and are not affected.

### N-10 Check, then commit and push

`npm run -s check` (types, lint, unit tests, build), contrast check, all guards, the browser text guard, and
screenshots on desktop and phone of: landing, pricing, sign in, Product Hub (two products and one product), ECL
results, the leases register, admin members and the platform console. Then commit and push to `main` and wait for
CI to pass.

## 5. Risks

| Risk                                                         | How it's handled                                                               |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Dense tables and numbers are harder to read in white on navy | body text `#DCE7EF` (not pure white), stripes, tabular figures; contrast check |
| Stage colours (green, amber, red) look different on navy     | new signal colours, each checked at 4.5:1 on navy and on its tint              |
| Printed reports and audit packs must stay on white           | print palette (N-1, N-9)                                                       |
| QR codes and the logo can disappear                          | white QR tile; emblem edge (N-3)                                               |
| Native controls (date picker, scrollbars) stay light         | `color-scheme: dark` (N-1)                                                     |

## 6. Decisions (defaults used if you just say go)

| #   | Question                                                   | Default                                                                               |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| N1  | Navy everywhere, or only on the website and sign-in pages? | Everywhere: website, sign in, app and staff console                                   |
| N2  | Primary button on navy                                     | Teal fill with navy text (white-filled buttons look like disabled ones on navy)       |
| N3  | Product window in the hero                                 | Navy frame and sidebar with a light content area, so it stands out like a real screen |
| N4  | Emails                                                     | Stay white with a navy header band                                                    |
| N5  | Printed reports                                            | Stay white                                                                            |
