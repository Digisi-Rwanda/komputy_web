import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ArrowLink } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Hl } from "@/components/atoms/Hl";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { IconBox } from "@/components/atoms/IconBox";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Faq } from "@/components/molecules/Faq";
import { StatsBand } from "@/components/molecules/StatsBand";
import { TestimonialCard } from "@/components/molecules/TestimonialCard";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { CtaBand } from "@/components/organisms/CtaBand";
import { FeatureTabs } from "./FeatureTabs";
import { ProductHero } from "./ProductHero";
import { SectionBar } from "./SectionBar";
import { H } from "./ui";
import { cta } from "@/lib/content";
import type { ProductCopy } from "@/lib/content/products/types";

/** room for the sticky header (68px) + section bar (56px) when jumping to an anchor */
const ANCHOR = "scroll-mt-[124px]";

type Slots = {
  crumb: string;
  /** laptop screen for the hero */
  screen: React.ReactNode;
  /** the product's special section (methodology / intake), rendered with id from p.nav */
  special: React.ReactNode;
  /** whether the special section comes before "How it works" */
  specialFirst?: boolean;
  panels: React.ReactNode[];
  reports: React.ReactNode[];
};

/** Shared product-page skeleton (SITE_STRUCTURE §5.2): same sections for every live product, different data. */
export function ProductPage({
  p,
  crumb,
  screen,
  special,
  specialFirst,
  panels,
  reports,
}: { p: ProductCopy } & Slots) {
  const steps = (
    <Section id="how" label={p.steps.eyebrow} className={ANCHOR}>
      <SectionHead
        title={
          <>
            <Eyebrow>{p.steps.eyebrow}</Eyebrow>
            <ScrubWords className="mt-5 font-display text-h2">
              <H h={p.steps.title} />
            </ScrubWords>
          </>
        }
        intro={p.steps.intro}
      />
      <Reveal
        as="ol"
        stagger={0.1}
        className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {p.steps.items.map((s, i) => (
          <li key={s.title} className="flex flex-col">
            {/* number tag on a rail that connects the four steps */}
            <div className="flex items-center">
              <span className="inline-flex h-7 min-w-9 items-center justify-center bg-blue px-1.5 font-mono text-tag text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className="h-px flex-1 bg-line-blue lg:-mr-4" />
            </div>
            <div className="mt-4 flex flex-1 flex-col border border-line bg-white p-6 transition-colors duration-300 hover:border-blue">
              <h3 className="font-display text-h3">{s.title}</h3>
              <p className="mt-3 text-[0.95rem] text-ink-2">{s.text}</p>
              <IconBox icon={s.icon} className="mt-10" />
            </div>
          </li>
        ))}
      </Reveal>
    </Section>
  );

  return (
    // overflow-x-clip (not hidden) keeps the sticky section bar working while edge + marks never cause sideways scroll
    <div className="overflow-x-clip">
      <ProductHero p={{ slug: p.slug, eyebrow: p.eyebrow, h1: p.h1, intro: p.intro, trialLabel: p.trialLabel, note: p.note, chips: p.chips }} crumb={crumb} screen={screen} />
      <SectionBar items={p.nav} trial={cta.trial(p.slug)} />

      <section
        id="overview"
        aria-label="Outcomes"
        className={`border-b border-line px-5 py-14 sm:px-10 lg:px-sheet lg:py-16 ${ANCHOR}`}
      >
        <StatsBand stats={p.stats} />
      </section>

      {specialFirst ? (
        <>
          {special}
          {steps}
        </>
      ) : (
        <>
          {steps}
          {special}
        </>
      )}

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
      </Section>

      <Section id="reports" label={p.reports.eyebrow} className={ANCHOR}>
        <SectionHead
          title={
            <>
              <Eyebrow>{p.reports.eyebrow}</Eyebrow>
              <ScrubWords className="mt-5 font-display text-h2">
                <H h={p.reports.title} />
              </ScrubWords>
            </>
          }
          intro={p.reports.intro}
        />
        <Reveal stagger={0.1} className="mt-16 grid gap-4 lg:grid-cols-3">
          {p.reports.items.map((r, i) => (
            <figure
              key={r.title}
              className="flex flex-col border border-line bg-white"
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
            <IconBox icon={ShieldCheck} className="bg-white" />
            <p className="max-w-[60ch] font-mono text-[0.8rem] leading-relaxed text-ink">
              {p.reports.audit}
            </p>
          </div>
          <ArrowLink href="/security" className="shrink-0">
            How we keep data safe
          </ArrowLink>
        </Reveal>
      </Section>

      <Section label="Testimonial">
        {/* shortcut: one quote per product, no carousel; add one when there are more customers (TODO real data) */}
        <Reveal className="flex min-h-[380px]">
          <TestimonialCard t={p.testimonial} active onSelect={() => {}} />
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
        <span className="inline-flex size-10 shrink-0 items-center justify-center bg-blue text-white transition-transform duration-300 group-hover:translate-x-1">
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

