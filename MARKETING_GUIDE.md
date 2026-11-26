# Komputy marketing site guide (for every agent)

Goal: the Komputy public site uses the **exact skeleton of the dub landing pages** already copied into
`src/components/marketing/{atoms,molecules,organisms,templates}` (from Template1, which renders identical to dub.co):
same sections, grid lines, spacing, typography, motion. **Only the words, data and inner graphics become Komputy.**

## Sources
- Komputy copy (use it, do not invent where it exists): `_reference/old-src/data/{content,services,pricing,security,updates,legal}.ts`
  (also present in `src/data/*`), old marketing components for intent: `_reference/old-src/components/organisms/marketing/*`,
  old pages: `_reference/old-src/app/(marketing)/*`.
- Skeleton reference: `/home/moses/Desktop/Coding/Development/Template/Template1` (`app/(marketing)/*` pages, `demo/registry/marketing-*.tsx`).
  Content now lives in `src/content/landing/*.ts` and `src/content/pages/*.ts` (currently dub text: you replace it).
- Product visuals: reuse the app's real UI pieces (`src/components/komputy/charts/*`, `src/components/charts/*`,
  `src/components/ui/*`, `src/components/blocks/dashboard/*`, `src/data/mock`) as live mini UI inside the dub frames
  (`molecules/app-window`, product-showcase `parts/`). Komputy mark: `public/brand/komputy-mark.svg` and
  `@/components/komputy/shared/komputy-logo` (KomputyLogo).

## Rules
1. **Keep the skeleton.** Keep every section's layout classes, GridSection/GridColumn structure, heading styles and
   animation classes. Change content files first; change organism code only where a dub-specific inner graphic
   (Lottie demo, dub logos, link/analytics UI, code samples, globe points) must become a Komputy graphic. When you
   rewrite an inner graphic keep its box size so the section height matches. Delete dub-only graphics you replace.
2. **Komputy wording.** Product "Komputy"; "ECL" only for the IFRS 9 module. **No em dash or en dash characters**
   anywhere (CI fails). No hyphens in reader-facing compound words where the old copy avoided them ("14 day trial").
3. **No fabricated real-world claims.** No real company logos (dub's customer logos must all go) and no quotes from
   real people. Institutions, people, testimonials, logos (render as neutral wordmarks: name in text + simple
   monogram), team members and headline figures are placeholders from the old Komputy copy / mock data
   (Kivu Commercial Bank, Northgate Leasing, Lakeshore Microfinance, ...). Mark each placeholder data block with
   `// shortcut: placeholder <what>, replace with real <what> before launch`.
   ERP/tool names (Excel, SAP, Oracle, Sage, Microsoft Dynamics, QuickBooks) may appear as text, not logos.
4. **Links:** internal routes: `/` (landing), `/pricing`, `/customers`, `/customers/<slug>`, `/enterprise`, `/about`,
   `/services/ecl|leases|credit-score|ifrs17`, `/security`, `/contact`, `/updates`, `/legal/<slug>`, `/sign-in`,
   `/sign-up`. Use plain `<a>` inside marketing components (as the existing ones do).
5. **Pages** wrap content in `MarketingLayout` from `@/components/marketing/templates/marketing-layout` with
   `activePath`, like Template1's `app/(marketing)/*/page.tsx`. Each page exports Komputy `metadata`.
   Routes live in `src/app/(marketing)/`. Next.js 16: `params` is a Promise.
6. **Tailwind only**, no CSS files. Motion: CSS keyframes from `tailwind.marketing.ts` or `motion/react`. Respect reduced motion.
7. **No backend.** Forms validate and show a success state / `toast` from sonner.
8. **Ownership:** edit only the files in your brief. Shared files (`src/content/landing/nav.ts`, `footer.ts`,
   `templates/*`, `site-nav`, `mobile-menu`, `site-footer`) belong to agent A.
9. **No verification runs** (no tsc, eslint, build, dev, screenshots). The conductor verifies once at the end.
   Write carefully typed code; read a component's props before using it.

Final report: files written/deleted, what is identical vs changed in the skeleton, placeholders used, anything you need.
