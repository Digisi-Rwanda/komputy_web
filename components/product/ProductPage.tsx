import Link from "next/link";
import { ArrowRight, Quote, ShieldCheck } from "lucide-react";
import { ArrowLink } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Hl } from "@/components/atoms/Hl";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { IconBox } from "@/components/atoms/IconBox";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Faq } from "@/components/molecules/Faq";
import { StatsBand } from "@/components/molecules/StatsBand";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { CtaBand } from "@/components/organisms/CtaBand";
import { FeatureTabs } from "./FeatureTabs";
import { ProductHero } from "./ProductHero";
import { SectionBar } from "./SectionBar";
import { H } from "./ui";
import { cta } from "@/lib/content";
import type { ProductCopy } from "@/lib/content/products/types";

/** room for the sticky header (78px) + section bar (56px) when jumping to an anchor */
const ANCHOR = "scroll-mt-[134px]";

type Slots = {
  crumb: string;
  /** laptop screen for the hero */
  screen: React.ReactNode;
  /** the product's special section (methodology / intake), rendered with id from p.nav */
  special: React.ReactNode;
  panels: React.ReactNode[];
  reports: React.ReactNode[];
};

/** Shared product-page skeleton: Hero, Overview (steps + outcomes), special, Features (+ reports), FAQ (+ quote), CTA. */
export function ProductPage({
  p,
  crumb,
  screen,
  special,
  panels,
  reports,
}: { p: ProductCopy } & Slots) {
  // per-product accent on top of the teal: ECL coral, Leases ochre
  const accent = p.slug === "leases" ? "ochre" : "coral";
  const overview = (
    <Section id="overview" label="Overview" className={ANCHOR}>
      <SectionHead
        title={
          <>
            <Eyebrow tone={accent}>{p.steps.eyebrow}</Eyebrow>
            <ScrubWords className="mt-5 font-display text-h2">
              <H h={p.steps.title} />
            </ScrubWords>
          </>
        }
        intro={p.steps.intro}
      />
      {/* steps as one numbered row (was its own section) */}
      <div id="how" className={`mt-16 ${ANCHOR}`}>
      <Reveal as="ol" stagger={0.08} className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {p.steps.items.map((s, i) => (
          <li key={s.title} className="flex flex-col gap-3 bg-paper p-6">
            <span className="flex items-center gap-3">
              <span className={`inline-flex h-7 min-w-9 items-center justify-center px-1.5 font-mono text-tag ${i === p.steps.items.length - 1 ? (accent === "coral" ? "bg-coral-ink text-white" : "bg-ochre-ink text-white") : i % 2 ? "bg-navy text-white" : "bg-blue text-on-brand"}`}>{String(i + 1).padStart(2, "0")}</span>
              <s.icon className="size-4 text-blue" strokeWidth={1.75} aria-hidden />
            </span>
            <h3 className="font-display text-h3">{s.title}</h3>
            <p className="text-[0.92rem] text-ink-2">{s.text}</p>
          </li>
        ))}
      </Reveal>
      </div>
      <StatsBand stats={p.stats} className="mt-4" />
    </Section>
  );

  return (
    // overflow-x-clip (not hidden) keeps the sticky section bar working while edge content never causes sideways scroll
    <div className="overflow-x-clip">
      <ProductHero p={{ slug: p.slug, eyebrow: p.eyebrow, h1: p.h1, intro: p.intro, trialLabel: p.trialLabel, note: p.note, chips: p.chips }} crumb={crumb} screen={screen} />
      <SectionBar items={p.nav} trial={cta.trial(p.slug)} />

      {overview}
      {special}

      <Section id="features" label="Features" className={ANCHOR}>
        <SectionHead
          title={
            <ScrubWords className="font-display text-h2">
              <H h={p.features.title} />
            </ScrubWords>
          }
          intro={p.features.intro}
        />
        <FeatureTabs
          items={p.features.items.map(({ icon: I, ...f }) => ({
            ...f,
            icon: <I className="size-5" strokeWidth={1.5} aria-hidden />,
          }))}
          panels={panels}
          stat={p.features.stat}
        />
        {/* reports, folded into Features */}
        <div id="reports" className={`mt-24 ${ANCHOR}`}>
          <Eyebrow tone={accent}>{p.reports.eyebrow}</Eyebrow>
          <h3 className="mt-4 max-w-[30ch] font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight tracking-[-0.035em]"><H h={p.reports.title} /></h3>
          <p className="mt-3 max-w-[60ch] text-ink-2">{p.reports.intro}</p>
        </div>
        <Reveal stagger={0.1} className="mt-10 grid gap-4 lg:grid-cols-3">
          {p.reports.items.map((r, i) => (
            <figure
              key={r.title}
              className="flex flex-col border border-line bg-paper"
            >
              <div className="flex-1 p-5">{reports[i]}</div>
              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
                <span className="font-mono text-tag">{r.title}</span>
                <span className="flex gap-1.5">
                  {r.formats.map((f) => (
                    <span
                      key={f}
                      className="border border-line px-2 py-1 font-mono text-[0.68rem] uppercase text-ink-2"
                    >
                      {f}
                    </span>
                  ))}
                </span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
        {/* Built for audit */}
        <Reveal className="mt-4 flex flex-col gap-5 border border-line-blue bg-wash p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <IconBox icon={ShieldCheck} className="bg-paper" />
            <p className="max-w-[60ch] font-mono text-[0.8rem] leading-relaxed text-ink">
              {p.reports.audit}
            </p>
          </div>
          <ArrowLink href="/security" className="shrink-0">
            How we keep data safe
          </ArrowLink>
        </Reveal>
      </Section>

      <Section id="faq" label="FAQ" className={ANCHOR}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <ScrubWords className="font-display text-h2">
              Questions <Hl>{p.faq.who} teams</Hl> ask.
            </ScrubWords>
            <p className="mt-8 text-lead text-ink-2">
              Something else? Write to us.
            </p>
            <ArrowLink href="/contact" className="mt-5">
              Contact
            </ArrowLink>
            {/* shortcut: one quote per product (was its own Testimonial section); TODO real customer data */}
            <blockquote className="tone-navy mt-12 p-6">
              <Quote className="size-6 fill-brand-light text-brand-light" strokeWidth={0} aria-hidden />
              <p className="mt-3 text-[1rem] leading-snug">“{p.testimonial.quote}”</p>
              <footer className="mt-4 font-mono text-[0.7rem] uppercase text-ink-2">{p.testimonial.name} · {p.testimonial.role}, {p.testimonial.org}</footer>
            </blockquote>
          </div>
          <Faq items={p.faq.items} className="lg:col-span-8" />
        </div>
      </Section>

      <CtaBand
        eyebrow={p.eyebrow}
        title={p.cta}
        sub="14-day free trial. No card. Your data stays isolated and yours."
        product={p.slug}
        primary={{ label: p.trialLabel, href: cta.trial(p.slug) }}
      />

      <Link
        href={p.next.href}
        className="group flex items-center gap-6 border-b border-line px-5 py-7 transition-colors hover:bg-wash sm:px-10 lg:px-sheet"
      >
        <span className="hidden font-mono text-tag uppercase text-muted sm:block">
          Next product
        </span>
        <span aria-hidden className="hidden h-8 w-px bg-line sm:block" />
        <span className="flex flex-1 flex-wrap items-center gap-3 font-display text-h3">
          {p.next.label}
          <Badge status="live" />
        </span>
        <span className="inline-flex size-10 shrink-0 items-center justify-center bg-coral-ink text-white transition-transform duration-300 group-hover:translate-x-1">
          <ArrowRight
            className="size-4"
            strokeWidth={1.75}
            aria-label="Next product"
          />
        </span>
      </Link>
    </div>
  );
}

