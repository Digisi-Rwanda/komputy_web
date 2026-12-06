import type { Metadata } from "next";
import { CalendarDays, CreditCard, Download } from "lucide-react";
import { ArrowLink } from "@/components/atoms/Button";
import { Hl } from "@/components/atoms/Hl";
import { Section } from "@/components/atoms/Section";
import { Faq } from "@/components/molecules/Faq";
import { RiseOnView } from "@/components/motion/RiseOnView";
import { CtaBand } from "@/components/organisms/CtaBand";
import { CompareTable } from "@/components/pricing/CompareTable";
import { Plans } from "@/components/pricing/Plans";
import { cta } from "@/lib/content";
import { faq } from "@/lib/content/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Komputy is priced per institution. Starter, Professional and Enterprise plans for IFRS 9 ECL and IFRS 16 leases. 14-day free trial, no card.",
};

const strip = [
  { icon: CalendarDays, text: "14-day free trial" },
  { icon: CreditCard, text: "No card required" },
  { icon: Download, text: "Your data stays yours" },
];

export default function PricingPage() {
  return (
    <>
      <Plans>
        <ul aria-label="Free trial" className="mt-6 flex flex-wrap justify-center gap-x-10 gap-y-3">
          {strip.map(({ icon: Icon, text }, i) => (
            <li key={text} className="flex items-center gap-3 font-mono text-tag uppercase">
              <Icon className={`size-5 ${["text-blue", "text-coral-ink", "text-ochre-ink"][i]}`} strokeWidth={1.5} aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </Plans>
      <CompareTable />
      <Section label="Pricing questions">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <RiseOnView className="max-w-[14ch] font-display text-h2">Questions about <Hl>buying</Hl> Komputy.</RiseOnView>
            <p className="mt-8 text-lead text-ink-2">Something else on your mind?</p>
            <ArrowLink href="/contact?topic=sales" className="mt-4">Talk to sales</ArrowLink>
          </div>
          <Faq items={faq} className="lg:col-span-7" />
        </div>
      </Section>
      <CtaBand title="Need a quote for your board?" primary={{ label: "Book a demo", href: cta.demo }} secondary={{ label: "Start free trial", href: cta.trial() }} />
    </>
  );
}
