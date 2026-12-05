# Komputy landing page: Home route (`/`) build plan

Scope: **one** landing page. It is the `/` route, from the header down to the footer.
- Pricing, Security and other pages come later as separate routes.
- Only their links and teasers appear on Home.

Sources:
- **A**: `Build/Inspiration.html` plus `Inspiration_files/`, a saved copy of the brik.space site. It is the reference for type, lines and motion.
- **B**: `Inspiration/Generated/Landing/01-home-1of4` to `01-home-4of4`, plus `12-nav-products-menu-and-mobile`. These are the reference for layout, content and colour.
- **C**: `Build/project`, an empty Next.js 16.5 project with React 19.3 and Tailwind 4.3. Next 16 has breaking changes: read `node_modules/next/dist/docs/` before writing code, as `AGENTS.md` says.

---

## 1. What we take from the HTML document (A)

### 1.1 Fonts (all files are already in `Inspiration_files/fonts/`)

| Font | Brik uses it for | We use it for |
|---|---|---|
| **HAL Matex** (Regular) | Big display headings, with letter-spacing tightened to −0.04 to −0.07em | All headings (H1 to H3) |
| **HAL Matex Book** | Body, nav, sub-copy | Body, nav, card text |
| **Proto Mono** (Medium) | Uppercase tags such as "YOURS TO KEEP" and "USE CASES" | Every mono label: eyebrows, badges, buttons, metric captions |
| EarlySans, Neue Haas Grotesk Display | Fallbacks or other pages | **Skip.** Nothing on our page needs them. |

- **Style sets:** HAL Matex has stylistic sets (`ss01` to `ss10`), and Brik switches them on in headings: `"ss02","ss03","ss04","ss05","ss09"`. We copy that, because it is what gives the headline its character.
- **Type scale:** Brik's desktop scale, which we copy:
  - H1 roughly 96/88, tracking −0.06em;
  - H2 roughly 56/56, tracking −0.04em;
  - H3 roughly 20/21, tracking −0.04em;
  - body 17/22, tracking −0.03em;
  - mono tag 14/19, tracking −0.02em, uppercase.
- **Mobile tokens:** these are read straight from the CSS:
  - H1 50/46;
  - H2 34/36;
  - page inset 15px;
  - section gap 90px;
  - button height 51px.

⚠️ **Licence:** HAL Matex, Proto Mono and Neue Haas are paid commercial fonts. Copying them out of Brik's site is fine for a private prototype, but a public Komputy site needs either bought licences or free look-alikes. Decision needed (§7).

### 1.2 Lines: the "ruled sheet" system
- **Page frame:** the content sits in a column with 1px vertical rules on its left and right (`#E5E5E5`), and the area outside them is a slightly darker grey gutter.
- **Section dividers:** every section is separated by a full-width 1px rule. There are no cards with shadows anywhere.
- **Section tags:** small mono-label boxes sit on a rule with a 1px border, for example "PRICING PLANS". These become our eyebrows ("■ PROOF", "IFRS 9 · IFRS 16").
- **Grid cells:** blocks such as steps and pricing tiles share their 1px borders, so there are no gaps between cells.
- **Buttons:** square, with no radius, and the hover fill wipes up from the bottom.
- From images B we add the `+` registration marks at rule crossings and the hatched side gutters.

### 1.3 Motion: the exact Brik recipes we reuse

| Brik recipe (keyframe, curve) | Where we use it |
|---|---|
| `hero-letter-rise`: each line slides up 125% inside an overflow mask. 1.25s, `cubic-bezier(.87,0,.13,1)`, staggered by line. | Hero H1, run on load |
| `hero-follow-rise`: opacity 0 and +24px, then in place. 0.7s, `cubic-bezier(.22,1,.36,1)`, delay about 1.4s on our page. | Hero sub-copy, buttons, trust line, laptop |
| `brik-nav-flip`: each letter is wrapped in a span, `perspective:150px`, `rotateX(360deg)` 0.5s, 35ms stagger. | Hovering nav links. Fix: the space must be the literal `" "`; that newline bug was the very thing that broke `Inspiration.html`. |
| Button wipe: a `::before` layer goes `scale-y 0→1` from the bottom, 0.3s, `(.22,1,.36,1)`. | Every primary and outline button |
| `brik-hero-send-arrow`: the arrow slides out and back in again. | The `→` inside buttons and card arrows |
| `brik-hero-chip-wave`: letters lift 3px in a wave. | Product badges in the mega-menu, on hover |
| "Other design tools stop at export": a scroll-scrubbed word reveal, where each word goes from grey to ink as it passes. | The "Quarter-end shouldn't depend…" headline, and the H2s of key sections |
| Use-cases sticky switcher: the list stays pinned, and the active item goes ink with its image cross-fading in. | "From raw data to signed-off numbers": the 3 steps stay pinned and the illustration changes with each step |
| `menu-in`: opacity and scale .98 to 1, 0.2s. | Products mega-menu, mobile menu |
| `marquee-scroll`, 40s, linear | Trust strip on mobile only |
| Reveal on enter: opacity and 16px, staggered. | Every section's content, once |

- Everything is wrapped in `prefers-reduced-motion: reduce`, which turns it off.
- **Tools:** plain CSS keyframes plus one small `useInView` hook built on IntersectionObserver. One dependency is added: **`motion`**, for the scroll-scrubbed word reveal, the sticky steps (`useScroll`) and the number counters.
- Not added: Lenis, GSAP. Native scrolling is enough.

### 1.4 What we do *not* take
- Brik's palette (pink, lime, orange chips).
- The WebGL toys.
- The community rail.
- The giant BRIK logo.

---

## 2. What we take from the generated images (B)

The images set the content, order and colour. They are cramped because a whole page was squeezed into one picture, so we **add breathing room**:
- section padding goes from about 80 to **140px** on desktop and **90px** on mobile;
- line lengths are capped at 60ch.

### 2.1 Colours: ours, not Brik's

| Token | Hex | Use |
|---|---|---|
| `ink` | `#0B0C0E` | Text, dark step rows |
| `blue` | `#2F5BEA` | Primary buttons, CTA band, checks |
| `blue-soft` | `#8FA9F2` | Highlighted words in headlines ("auditor-ready in days,") |
| `wash` | `#F4F7FE` | Highlight panels, the Komputy table column |
| `navy` | `#0A1433` | Proof section, footer |
| `line` | `#E4E7EC` | All rules |
| `mark` | `#9AA3AF` | `+` registration marks |
| `paper` | `#FFFFFF` | Page; `#F6F7F9` for the gutters |
| `ok` | `#12B76A` | "All systems operational" dot |
| `x` | `#E5484D` | Cross icons in the comparison table |

### 2.2 Sections, in order (Home)

0. **Header**
   - Logo, plus Products ▾ / Pricing / Security / About / Updates separated by vertical rules.
   - Buttons: LOG IN (outline) and START FREE TRIAL → (blue).
   - Sticky, white, with a 1px bottom rule.
   - **Products mega-menu** (image 12): 4 cells (ECL · IFRS 9, Lease Accounting · IFRS 16, Credit Scoring, IFRS 17), each with an icon, a line of text and a LIVE or COMING SOON badge. Below them: "Not sure which one fits?" with TALK TO US → and COMPARE PLANS.
   - **Mobile:** a hamburger opens a full-height menu with Products as an accordion, then START FREE TRIAL, LOG IN and SALES@KOMPUTY.COM.
1. **Hero**
   - Text:
     - eyebrow "□ IFRS 9 · IFRS 16";
     - H1 "Your IFRS numbers, / *auditor-ready in days,* / not weeks." with the second line in `blue-soft`;
     - sub-copy;
     - two buttons;
     - "14-day trial · No card required".
   - Right side:
     - a **laptop** showing a live HTML dashboard (ECL · Q3 2026 run, APPROVED, Total ECL RWF 4.21B, Stage 1/2/3, ECL by scenario chart, staging bars);
     - floating tags AUDIT TRAIL ON, IFRS 9 READY and REPORT SIGNED OFF ✓, each with an offset hatched shadow.
   - Background: the blue **dot-stipple mountain range** behind everything.
2. **Trust strip**
   - "■ BUILT FOR REGULATED FINANCE TEAMS", then 3 cells: IN-REGION data hosting, MAKER-CHECKER sign-off on every run, BUILT IN KIGALI by IFRS practitioners.
   - The cells are separated by vertical rules; on mobile the strip becomes a marquee.
3. **Problem**
   - H2 "Quarter-end shouldn't depend on one spreadsheet.", revealed word by word on scroll, with a paragraph to the right.
   - 3 columns with icons in boxes: Automated runs, Traceable numbers, Audit-ready evidence.
   - **Stat band** on `wash`: "Close the quarter with numbers you can defend." | **10 → 2 days** TIME TO CLOSE | **100%** FIGURES TRACEABLE.
4. **Products**
   - H2 "One workspace, *every standard* you report on."
   - Product list:
     - ECL · IFRS 9 is LIVE and expanded, with its text and EXPLORE ECL →;
     - Lease Accounting · IFRS 16 is LIVE;
     - Credit Scoring is SOON;
     - IFRS 17 is SOON.
   - Big stat "4 days → 1" AVERAGE ECL RUN.
   - Right: a framed **dashboard panel** (stage migration table, staging-by-quarter bars, PD curve line). Hovering a product in the list swaps the panel.
5. **How it works**
   - H2 "From raw data to *signed-off* numbers."
   - Left: a pinned illustration panel (file stack → Σ cube → signed doc with lock).
   - Right: 3 dark ink rows: 01 Upload, 02 Compute, 03 Review and sign off.
   - Scrolling makes each row active in turn, and the illustration highlights that stage.
6. **Built for auditors**
   - H2 "Built for the people who *audit* your numbers."
   - 3 cells:
     - Every number traceable: the RWF 4.21B figure with a branching tree to GL Entry / Bank Statement / Audit File; the lines draw in.
     - Maker-checker sign-off: the blue cell, with MK and JN → APPROVED.
     - Versioned runs: run v3/v2/v1 with a COMPARE button.
7. **Proof** (navy)
   - "■ PROOF", H2 "Built with the people who *audit* these numbers.", and a paragraph.
   - 3 counters: **40+** Institutions, **1,200** Runs signed off, **0** Audit restatements.
   - A full-width photo of a team reviewing numbers.
8. **Comparison**
   - H2 "Spreadsheets got you here. They won't get you *through audit.*"
   - Table with columns CAPABILITY / SPREADSHEETS / KOMPUTY:
     - 6 rows;
     - red ✕ cells against blue ✓ cells;
     - the Komputy column is tinted `wash`;
     - the checks tick in one row at a time.
9. **Testimonials**
   - H2 "Trusted by teams who *sign* the numbers."
   - A carousel of portrait cards with blue halftone photos. The active card is wide and has a dark quote box; the others are narrow.
   - Below: dots and ← → controls.
10. **Security**
    - H2 "Safe enough to send to your *IT team.*"
    - Illustration: shield and server stack.
    - 3 cells: Encrypted (TLS 1.3 · AES-256), Isolated (one workspace per institution), Logged (every action, exportable).
    - Link: READ ABOUT SECURITY →
11. **CTA band** (blue)
    - "Run your next provision on Komputy."
    - Buttons: START FREE TRIAL → (white) and BOOK A DEMO (outline white).
12. **Footer** (navy)
    - Logo and a newsletter form (email + SUBSCRIBE).
    - 4 link columns: Products, Company, Trust, Legal.
    - Bottom row: "● All systems operational", "POWERED BY FSC (RWANDA) LIMITED", "© 2026 KOMPUTY".
    - Below that: a giant **dot-pattern "KOMPUTY" wordmark**, cut off at the bottom edge.

---

## 3. Realistic assets: research, not hand-drawing

| Asset | Source | How we make it ours |
|---|---|---|
| **Mountain stipple (hero)** | A real free photo of the Virunga or Rwandan hills from Unsplash or Pexels (free licence). This ties the page to "Built in Kigali". | A Node script using `sharp`, as a one-off dev dependency, turns the photo into a blue dot stipple (`blue` on white) and exports AVIF/WebP. Optional slow parallax. |
| **Team photo (Proof)** | Unsplash or Pexels, African finance professionals at a laptop (free licence) | Crop and colour-grade it slightly cool so it sits on navy |
| **Testimonial portraits** | Unsplash or Pexels portraits | The same `sharp` script turns them into blue halftone duotones, so all portraits match |
| **Isometric illustrations** (data→Σ→doc, shield and server) | Free isometric icon sets, or hand-built SVG line art | Redrawn as 1.5px blue line SVG with a dot-pattern fill, so they can animate (lines draw in) |
| **Laptop frame** | A free MacBook SVG mockup from a CC0 Figma community file, or a CSS device frame | The screen is **real HTML**, not a screenshot, so it stays crisp and is ours |
| **Icons** | `lucide-react` (ISC licence): RefreshCw, ShieldCheck, FileText, LineChart, Star, Scale, Lock, ArrowRight, ArrowUpRight, Check, X | Shown at 1.5px stroke inside 44px square boxes with a 1px border |
| **Dot wordmark (footer)** | Built with code | An SVG `<text>` filled with a `<pattern>` of dots. No image needed. |
| **Logo** | Komputy chevron mark | An SVG redrawn from the images. **If you have the real logo file, send it.** |

`scripts/stipple.mjs` stays in the repo, so any new photo can be reprocessed the same way.

---

## 4. Project structure (C)

```
project/
  public/
    fonts/          HALMatex-Regular.woff2, HALMatex-Book.woff2, ProtoMono-Medium.woff2 (converted from .ttf)
    images/hero/    mountains-stipple.avif/.webp (+ source photo credit in CREDITS.md)
    images/proof/   team.avif
    images/people/  aline.avif, eric.avif, … (halftone)
    images/illustrations/  pipeline.svg, security.svg
    brand/          komputy-mark.svg, komputy-wordmark.svg
  app/
    layout.tsx      next/font/local loads the 3 fonts → CSS vars; metadata
    globals.css     Tailwind v4 @theme tokens (colours, type scale, spacing), keyframes, reduced-motion
    page.tsx        composes the sections, nothing else
  components/
    atoms/      Button, LinkArrow, Eyebrow, Badge, IconBox, Rule, RegMark, Container, Heading (supports highlighted words), MonoLabel, Counter, Check/Cross
    molecules/  NavLink (flip letters), ProductCard, StepRow, StatBlock, FeatureItem, FloatingTag (hatched shadow), TableRow, TestimonialCard, FooterColumn, NewsletterForm, CarouselControls
    organisms/  Header (+ ProductsMenu, MobileMenu), Hero (+ LaptopDashboard, MiniChart), TrustStrip, Problem, Products, HowItWorks, AuditorFeatures, Proof, Comparison, Testimonials, Security, CtaBand, Footer (+ DotWordmark)
  hooks/        useInView.ts
  scripts/      stipple.mjs
```

Rules:
- Every atom has all of its states styled: hover, focus-visible (2px blue ring offset by 2px), active and disabled.
- No rounded corners, no shadows except the hatched offset shadow, no gradients.
- Section content lives in one typed array per section, so copy changes in one place.
- Charts are inline SVG paths. No chart library is needed for the decorative charts.

Dependencies added: `motion`, `lucide-react`, and the dev dependency `sharp`. Nothing else.

---

## 5. Responsive plan

| Width | Layout |
|---|---|
| ≥1280 | Same as the images, with a 1200px column between ruled gutters |
| 1024–1279 | Same layout, tighter gutters |
| 768–1023 | Two-column sections stack (heading, then paragraph). The laptop sits under the hero text. Steps are no longer pinned. The comparison table stays a table. |
| <768 | Uses Brik's mobile tokens (15px inset, H1 50/46, 51px buttons):<br>• hamburger menu<br>• trust strip becomes a marquee<br>• the product list becomes an accordion<br>• the auditor cells stack<br>• the table hides the "Spreadsheets" column and shows ✕ inline<br>• the testimonial carousel can be swiped<br>• footer columns become 2×2 |

Checks:
- no horizontal scroll at 360px;
- tap targets at least 44px;
- real text everywhere, with no text baked into images;
- AA contrast, including the `blue-soft` words on white. Large text only, ≥ 3:1. Verify, and darken to about `#6F8FEA` if needed.

---

## 6. Build order and the self-check loop

1. **Foundation**
   - Read the Next 16 docs.
   - Copy the fonts, wire up `next/font/local`, and add the tokens and keyframes to `globals.css`.
2. **Assets**
   - Download the photos.
   - Run `stipple.mjs` and `halftone`.
   - Draw the SVGs and the logo.
   - Write `CREDITS.md`.
3. **Atoms**
   - Build them all on a temporary `/_kit` page that shows every state, then screenshot it and review it.
   - The `/_kit` page is deleted before hand-off.
4. **Molecules**, then **organisms**, one section at a time, top to bottom.
5. **Compose `/`.**
6. **Check** with Playwright using the system Chrome, at 1440, 1024, 768 and 390:
   - full-page screenshots of every section next to its B image;
   - fix whatever differs, then repeat until each section matches the image or is better.
   - Also verify the motion: the H1 rise, a scroll through every reveal, and the reduced-motion mode.
7. `next build` and lint must be clean, and Lighthouse must reach at least 95 for performance, accessibility and best practices.

Parallel agents, used after step 3 so that they share the atoms:
- agent A takes the Header, Hero and Trust strip;
- agent B takes Problem, Products and How it works;
- agent C takes Auditor features, Proof and Comparison;
- agent D takes Testimonials, Security, CTA and Footer.

I then do the composition and the screenshot loop.

---

## 7. Decisions needed before "go"

1. **Font licence.** Either:
   - **(a)** use the real HAL Matex and Proto Mono files for now, treated as a prototype, and buy the licences before going public; or
   - **(b)** use free look-alikes from the start: *Host Grotesk*, *Instrument Sans* or *Geist* for headings, and *JetBrains Mono* or *Geist Mono* for labels.

   I recommend **(a)** for design fidelity, as long as the site stays private.
2. **Logo.** Do you have the real Komputy logo file, or should I redraw the chevron mark from the images?
3. **Numbers and testimonials.** Are 40+, 1,200, 0, "10 → 2 days" and the quotes real? If not, I keep them as placeholders marked `// TODO real data`.
4. **Currency.** The hero says RWF 4.21B but the dashboard prompts used USD. I'll use **RWF** on the landing page unless you say otherwise.
