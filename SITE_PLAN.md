# Komputy public site: every route up to (and including) authentication

Home is done (`LANDING_PLAN.md`). This plan covers every other public route and the auth flow. Only the app (dashboard) is left out.

**Sources:**

- `Build/Inspiration/SITE_STRUCTURE.md`: page-by-page content, CTAs and SEO.
- `Build/Inspiration/Generated/Landing/*.png`: the design reference for each page.
- **Komputy API** (`Coding/Development/Komputy/komputy_server/api`):
  - Auth endpoints: `auth.controller.ts` and `auth.dto.ts`.
  - Public forms: `access-requests` (`public/contact`, `public/subscribe`, `public/waitlist`).
  - Plans: `catalog`.
- **Komputy web** (`komputy_web/src/app/(auth)`, `components/komputy/auth`): the reference for the auth flow logic. We use its behaviour, not its look.

## 1. Route map

| Group     | Route                                            | Reference image            | Owner     |
| --------- | ------------------------------------------------ | -------------------------- | --------- |
| marketing | `/`                                              | 01-home-\*                 | done      |
| marketing | `/products/ecl`, `/products/leases`              | 02-ecl-_, 03-leases-_      | Agent P   |
| marketing | `/products/credit-scoring`, `/products/ifrs17`   | 04-coming-soon             | Agent C   |
| marketing | `/pricing`                                       | 05-pricing-\*              | Agent C   |
| marketing | `/security`                                      | 06-security-\* (variant a) | Agent S   |
| marketing | `/about`                                         | 07-about-\*                | Agent S   |
| marketing | `/contact`                                       | 08-contact                 | Agent D   |
| marketing | `/updates`, `/updates/[slug]`                    | 09-updates                 | Agent D   |
| marketing | `/legal/[doc]` (terms, privacy, dpa, cookies)    | 10-legal-terms             | Agent D   |
| marketing | 404 (`app/not-found.tsx`)                        | 11-signup-and-404 (right)  | conductor |
| auth      | `/sign-in`, `/sign-in/mfa`                       | 11-signup (left) skin      | Agent A   |
| auth      | `/sign-up` (`?product=`)                         | 11-signup (left)           | Agent A   |
| auth      | `/verify-email-pending`, `/verify-email?token=`  | same skin                  | Agent A   |
| auth      | `/forgot-password`, `/reset-password?token=`     | same skin                  | Agent A   |
| auth      | `/invite/[token]`                                | same skin                  | Agent A   |
| auth      | `/select-workspace`, `/new-workspace`            | same skin                  | Agent A   |
| auth      | `/auth/error`                                    | same skin                  | Agent A   |
| infra     | `sitemap.ts`, `robots.ts`, per-page metadata, OG | n/a                        | conductor |

## 2. Shared system (already built; reuse it, don't fork it)

- **Tokens:** `app/globals.css`, Tailwind v4 `@theme`. Colours are ink, blue, blue-soft, wash, navy, line, line-blue, mark and gutter.
- **Fonts:**
  - `font-display` is HAL Matex;
  - `font-sans` is Matex Book;
  - `font-mono` is Geist Mono.
- **Atoms:**
  - `Button`, `ButtonLink`, `ArrowLink`, `ArrowSlide`;
  - `Eyebrow`;
  - `Badge`, `Chip`;
  - `IconBox`;
  - `Hl`, for highlighted words in headings;
  - `Logo`, `LogoMark`;
  - `Section`, `SectionHead`, `RegMark`;
  - **Form:** `Field`, `Input`, `Select`, `Textarea`, `Checkbox`, `Segmented`, `FormNotice`.
- **Molecules:**
  - `FeatureItem`, `FloatingTag`, `MiniChart`, `NavFlipLink`;
  - `NewsletterForm`, which takes a `tone` prop;
  - `Faq`, `Breadcrumb`, `StatsBand`;
  - `PipelineArt`, `SecurityArt`, `TestimonialCard`.
- **Organisms:**
  - `Header`, `Footer`, `CtaBand` (`title`, `product`, `primary`, `secondary`);
  - `PageIntro`: the inner-page H1 header;
  - `LaptopDashboard`;
  - the Home sections.
- **Motion (GSAP only):**
  - `Reveal`, with `stagger`;
  - `RiseLines`: an h1 that rises on load;
  - `RiseOnView`: an h2 that rises on scroll;
  - `ScrubWords`: a heading whose words darken as you scroll;
  - `Counter`;
  - `lib/gsap.ts` exports `gsap`, `ScrollTrigger`, `SplitText`, `useGSAP`, `REDUCED`, `EASE_*`.
- **Data:**
  - `lib/content.ts`: `products` (with `slug` and `service` id), `nav`, `footer`, and `cta.trial(product)` / `cta.demo`.
  - Page copy goes in `lib/content/<page>.ts`.
- **API:** `lib/api.ts`:
  - `apiFetch(path, { body })` sends credentials and throws `ApiError(status, message, data)`;
  - `safeNext()` guards redirects.
  - The base URL is `NEXT_PUBLIC_API_URL`, and paths start with `/api/...`.
- **Marketing layout:** `app/(marketing)/layout.tsx` provides the sheet, Header and Footer. Pages render sections only.

## 3. Rules every page follows

1. **One `<h1>` per page.**
   - Inner pages use `PageIntro` or `RiseLines`.
   - Section titles are `h2` and go through `ScrubWords` or `RiseOnView`.
   - Highlighted words use `<Hl>`.
2. **Layout grammar:**
   - Sections are full-width bands separated by hairlines, with `+` marks.
   - Cells share borders. No rounded corners, no shadows, no gradients. The only exception is the hatched `FloatingTag` shadow.
   - Use generous spacing (`Section` padding) instead of the cramped layouts in the images.
3. **Motion:**
   - GSAP or Tailwind only; no hand-written CSS or `@keyframes` in components.
   - Every animation is disabled under `prefers-reduced-motion`.
   - Content must still read correctly before JavaScript runs.
4. **Copy:**
   - Plain, concrete, and the same voice as Home.
   - Numbers that aren't confirmed are marked `// TODO real data`.
5. **CTAs (SITE_STRUCTURE §4.3):**
   - The trial link is `cta.trial(product)`.
   - The demo link is `/contact?topic=demo`.
   - Coming-soon pages use a waitlist instead of a trial.
   - Security and legal pages link to `/contact?topic=security`.
6. **Forms:**
   - Every form posts to the real API.
   - Each has a hidden honeypot field `website`.
   - Each has inline validation, a busy state, a server-error `FormNotice`, and a success state shown in place of the form.
   - No fake success.
7. **Accessibility:**
   - labels linked to their inputs;
   - `aria-invalid` and `aria-describedby` on errors;
   - visible focus;
   - keyboard access for menus, tabs and accordions;
   - targets at least 44px;
   - AA contrast.
8. **Responsive:** no horizontal scroll at 360px. Check at 1440, 820 and 390.
9. **Next 16 specifics (`cacheComponents` is on):**
   - `params` and `searchParams` are Promises.
   - `useSearchParams` must sit inside a `<Suspense>` boundary.
   - Use the `PageProps<"/route">` and `LayoutProps` globals.
   - Export `metadata` (or `generateMetadata`) on every page.
   - Read `node_modules/next/dist/docs/` before using an unfamiliar API.

## 4. Auth flow (behaviour from komputy_web, skin from image 11)

**Skin:** a split screen.

- **Left:** a slim header (logo, then "Already have an account? LOG IN →" or the reverse) and the form.
- **Right:** a navy panel with the dotted terrain and 3 blue-square facts. The facts change per screen. It is hidden below `lg`.

**Screens:**

- **sign-in:** email and password, plus "keep me signed in".
  - Shows the lockout notice from `data.attemptsLeft` and `data.lockedUntil`.
  - `mfaRequired` sends the user to `/sign-in/mfa?challenge=…`.
  - Otherwise it goes to `safeNext(res.next)`, on the app origin.
  - "Continue with SSO" calls `GET /api/auth/sso`, which currently returns 501, and the screen shows that message.
- **mfa:** a 6-digit TOTP code, or a backup code via a mode switch, plus "trust this device". Posts to `/api/auth/mfa/verify`.
- **sign-up:**
  - Fields: name, email, password with a strength meter, company, country, reporting currency, financial year end, size, services (only the live ones, preselected from `?product=`), and a terms checkbox.
  - Posts to `/api/auth/sign-up`, which returns `next`, usually `/verify-email-pending`.
  - Laid out in 2 steps, like the reference app.
- **verify-email-pending:** "check your email" with a resend button (`/verify-email/resend`) and a cooldown.
- **verify-email:** reads `?token`, posts it automatically, and shows a success or expired state with a resend option.
- **forgot-password / reset-password:**
  - Forgot shows the same answer whether or not the account exists.
  - Reset requires matching passwords and shows a strength meter.
- **invite/[token]:**
  - `GET /api/auth/invites/:id` previews the invite: inviter, workspace and role.
  - New account: name, password and terms. Existing account: a one-click accept.
  - Covers the invalid and expired states.
- **select-workspace / new-workspace:**
  - Lists `GET /api/workspaces` and posts `POST /api/workspaces/select`.
  - Creating one posts `POST /api/workspaces`.
  - Signed-out users are sent to sign-in.
- **auth/error:** maps the `?code` value to a human message.

## 5. Quality loop (conductor)

1. Each agent builds its routes, then runs `tsc` and `eslint`.
2. Each agent takes screenshots at 1440, 820 and 390 with `scratchpad/ll/shot.mjs`.
3. Each agent compares its pages with the reference image and fixes what differs.
4. The conductor reviews every route: visual pass, links, motion and console errors.
5. The conductor sends fixes back, then runs `next build` once at the end.
