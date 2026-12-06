"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/atoms/Button";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Segmented } from "@/components/atoms/Form";
import { Hl } from "@/components/atoms/Hl";
import { Section } from "@/components/atoms/Section";
import { Reveal } from "@/components/motion/Reveal";
import { RiseLines } from "@/components/motion/RiseLines";
import { cn } from "@/lib/cn";
import { plans, type Billing } from "@/lib/content/pricing";

/** Page header with the billing toggle, then the three plans as one shared-border table. */
/** `children`: a footnote line under the plan cards (pricing page passes the free-trial points). */
export function Plans({ children }: { children?: React.ReactNode }) {
  const [billing, setBilling] = useState<Billing>("yearly");
  return (
    <>
      <Section label="Pricing" inner="pt-12 pb-12 lg:pt-16 lg:pb-14">
        <Eyebrow>Pricing</Eyebrow>
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <RiseLines className="font-display text-intro lg:col-span-7">
            Priced per institution, <Hl>not per spreadsheet.</Hl>
          </RiseLines>
          <Reveal delay={0.5} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[40ch] text-lead text-ink-2">Every plan includes onboarding, unlimited runs and your data, always exportable.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Segmented name="billing" value={billing} onChange={setBilling} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />
              <span className="inline-flex h-[42px] items-center bg-coral-ink px-3 font-mono text-[0.72rem] uppercase text-white">2 months free</span>
            </div>
          </Reveal>
        </div>
      </Section>

      <section aria-label="Plans" className="relative border-b border-line px-5 py-10 sm:px-10 lg:px-sheet lg:py-14">
        <Reveal stagger={0.08} className="grid border border-line lg:grid-cols-3">
          {plans.map((p) => {
            const hot = "recommended" in p;
            return (
              <div key={p.id} className={cn("relative flex flex-col px-5 py-12 sm:px-10 lg:px-10 lg:py-14", hot ? "bg-blue text-on-brand" : "border-line not-last:border-b lg:not-last:border-r lg:not-last:border-b-0", p.id === "enterprise" && "tone-navy")}>
                {hot && <span className="absolute top-0 right-6 bg-coral-ink px-2.5 py-1 font-mono text-[0.7rem] uppercase text-on-ink">Most chosen</span>}
                <h2 className="font-display text-[2rem] leading-none tracking-[-0.04em]">{p.name}</h2>
                <p className={cn("mt-3", hot ? "text-on-brand/80" : "text-ink-2")}>{p.who}</p>
                <p className="mt-10 flex items-baseline gap-2 font-display">
                  <span className="text-[3.6rem] leading-none tracking-[-0.05em] tabular-nums">{p.price ? `$${p.price[billing].toLocaleString("en-US")}` : "Custom"}</span>
                  {p.price && <span className="font-mono text-tag uppercase">/month</span>}
                </p>
                <p className={cn("mt-4 font-mono text-tag uppercase", hot ? "text-on-brand/80" : "text-ink-2")}>
                  {p.price ? `Billed ${billing} · ${p.note}` : p.note}
                </p>
                <ButtonLink href={p.cta.href} variant={hot ? "light" : "outline"} arrow={hot} className="mt-9 w-full">{p.cta.label}</ButtonLink>
                <ul className="mt-9 flex flex-col gap-3.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <span className={cn("mt-0.5 inline-flex size-[18px] shrink-0 items-center justify-center", hot ? "bg-on-brand text-blue" : "bg-blue text-on-brand")}>
                        <Check className="size-3" strokeWidth={2.5} aria-hidden />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </Reveal>
        {children}
      </section>
    </>
  );
}
