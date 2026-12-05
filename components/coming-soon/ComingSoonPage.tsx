import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Hl } from "@/components/atoms/Hl";
import { IconBox } from "@/components/atoms/IconBox";
import { RegMark, Section, SectionHead } from "@/components/atoms/Section";
import { Breadcrumb } from "@/components/molecules/Breadcrumb";
import { Reveal } from "@/components/motion/Reveal";
import { RiseLines } from "@/components/motion/RiseLines";
import { RiseOnView } from "@/components/motion/RiseOnView";
import { products } from "@/lib/content";
import type { ComingSoon } from "@/lib/content/coming-soon";
import { ComingSoonArt } from "./ComingSoonArt";
import { WaitlistForm } from "./WaitlistForm";

const ART_ROWS: Record<ComingSoon["slug"], [string, string, string]> = { "credit-scoring": ["R1", "R2", "R3"], ifrs17: ["GMM", "PAA", "VFA"] };

export function ComingSoonPage({ page }: { page: ComingSoon }) {
  const product = products.find((p) => p.slug === page.slug)!;
  const live = products.filter((p) => p.status === "live");
  const [a, hl, b] = page.headline;
  return (
    <>
      <Section marks={false} label={product.name} inner="pt-12 pb-20 lg:pt-16 lg:pb-24">
        <Breadcrumb items={[{ label: "Products", href: "/#products" }, { label: product.name }]} />
        <div className="mt-10 grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow hollow>{product.name}</Eyebrow>
              <span className="border border-ink/60 px-2 py-0.5 font-mono text-[0.7rem] uppercase text-ink">Coming soon</span>
            </div>
            <RiseLines className="mt-6 max-w-[16ch] font-display text-display">
              {a}<Hl>{hl}</Hl>{b}
            </RiseLines>
            <Reveal delay={0.5}>
              <p className="mt-7 max-w-[42ch] text-lead text-ink-2">{page.promise}</p>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <a href="#waitlist" className="group/btn inline-flex h-12 items-center gap-2.5 border border-blue bg-blue px-6 font-mono text-tag uppercase text-white transition-colors hover:border-ink hover:bg-ink">
                  Join the waitlist <ArrowDown className="size-4" strokeWidth={1.75} aria-hidden />
                </a>
                <span className="font-mono text-tag uppercase text-ink">{page.eta}</span>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.3} className="relative border border-line-blue lg:col-span-6">
            <RegMark className="-top-1.5 -left-1.5" />
            <RegMark className="-top-1.5 -right-1.5" />
            <RegMark className="-bottom-1.5 -left-1.5" />
            <RegMark className="-right-1.5 -bottom-1.5" />
            <div className="p-4 sm:p-8"><ComingSoonArt rows={ART_ROWS[page.slug]} /></div>
          </Reveal>
        </div>
      </Section>

      <Section label={`What ${product.short} will do`}>
        <SectionHead title={<RiseOnView className="max-w-[16ch] font-display text-h2">{page.doHead}</RiseOnView>} intro={page.doIntro} />
        <Reveal stagger={0.1} className="mt-16 grid border-t border-line md:grid-cols-3">
          {page.features.map((f) => (
            <div key={f.title} className="flex flex-col gap-5 border-b border-line py-10 md:border-b-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0">
              <IconBox icon={f.icon} />
              <div>
                <h3 className="font-display text-h3">{f.title}</h3>
                <p className="mt-2 text-ink-2">{f.text}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </Section>

      <section id="waitlist" aria-label="Waitlist" className="relative scroll-mt-[68px] border-b border-line">
        <RegMark className="-top-1.5 -left-1.5" />
        <RegMark className="-top-1.5 -right-1.5" />
        <div className="grid lg:grid-cols-12">
          <div className="px-5 py-[80px] sm:px-10 lg:col-span-5 lg:border-r lg:border-line lg:px-16 lg:py-[110px]">
            <Eyebrow hollow>Waitlist</Eyebrow>
            <RiseOnView className="mt-5 font-display text-h2">Be first to try it.</RiseOnView>
            <p className="mt-6 max-w-[38ch] text-lead text-ink-2">We’ll invite early-access teams first. A small group of institutions will shape it with us. No commitment.</p>
            <ul className="mt-9 flex flex-col gap-3 font-mono text-tag uppercase">
              {["Early access", "Input on the roadmap", "Founding price"].map((t) => (
                <li key={t} className="flex items-center gap-3"><span aria-hidden className="size-2.5 bg-blue" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative flex items-center bg-wash px-5 py-[80px] sm:px-10 lg:col-span-7 lg:px-16 lg:py-[110px]">
            <div className="max-w-[520px]"><WaitlistForm service={product.service} product={product.name} /></div>
          </div>
        </div>
      </section>

      <Section label="Available today">
        <p className="font-mono text-tag uppercase text-ink">Available today</p>
        <div className="mt-6 grid border border-line-blue md:grid-cols-2">
          {live.map((p) => (
            <Link key={p.slug} href={p.href} className="group/btn flex items-center gap-5 border-line-blue p-6 transition-colors hover:bg-wash not-last:border-b md:not-last:border-r md:not-last:border-b-0 lg:p-8">
              <IconBox icon={p.icon} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-3 font-display text-h3">{p.name}<Badge status="live" /></span>
                <span className="mt-1 block text-ink-2">{p.text}</span>
              </span>
              <span className="inline-flex size-8 shrink-0 items-center justify-center bg-blue text-white transition-colors group-hover/btn:bg-ink">
                <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
