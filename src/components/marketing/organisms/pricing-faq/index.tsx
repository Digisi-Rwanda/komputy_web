"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { SectionArc } from "@/components/marketing/atoms/section-arc";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { RichText } from "@/components/marketing/molecules/rich-text";
import { pricingFaq, pricingFaqIntro } from "@/content/pages/pricing";
import { ArrowRight, Plus } from "lucide-react";

/**
 * Pricing FAQ: white section opening with the arc over the testimonials; intro (sticky) on the left, large pill
 * questions on the right. One open at a time, the first open by default; the plus turns into a cross.
 */
export function PricingFaq({
  content = pricingFaq,
  intro = pricingFaqIntro,
}: {
  content?: typeof pricingFaq;
  intro?: typeof pricingFaqIntro;
}) {
  return (
    <section className="relative z-10 bg-pure-white">
      <SectionArc className="absolute inset-x-0 bottom-full h-[clamp(36px,5vw,80px)] text-pure-white" />
      <SiteContainer className="grid gap-10 pb-[clamp(5rem,9vw,8rem)] pt-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <SlideUp className="lg:sticky lg:top-32 lg:self-start">
          <Eyebrow>{intro.label}</Eyebrow>
          <h2 className="font-display mt-4 max-w-[14ch] text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
            {intro.title}
          </h2>
          <p className="mt-5 max-w-[26rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.15rem)] leading-relaxed text-navy-600">
            {intro.help}
          </p>
          <a
            href={intro.cta.href}
            className="group mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-navy-900 px-6 text-[15px] font-semibold text-pure-white transition-all hover:bg-navy-800 hover:ring-4 hover:ring-brand-200"
          >
            {intro.cta.label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </SlideUp>

        <SlideUp delay={120}>
          <Accordion.Root
            type="single"
            collapsible
            defaultValue={content.items[0]?.question}
            className="flex flex-col gap-3"
          >
            {content.items.map((item) => (
              <Accordion.Item
                key={item.question}
                value={item.question}
                className="rounded-[24px] bg-mint-50 ring-1 ring-navy-900/[0.05] transition-[background-color,box-shadow] duration-300 data-[state=open]:bg-pure-white data-[state=open]:shadow-[0_18px_40px_-26px_rgba(11,45,77,0.35)]"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 rounded-[24px] px-[clamp(1.25rem,2vw,1.75rem)] py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    <span className="text-[clamp(1rem,0.95rem+0.2vw,1.15rem)] font-semibold text-navy-900">
                      {item.question}
                    </span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pure-white text-navy-900 ring-1 ring-navy-900/10 transition-[transform,background-color,color] duration-300 group-data-[state=open]:rotate-45 group-data-[state=open]:bg-navy-900 group-data-[state=open]:text-pure-white motion-reduce:transition-none">
                      <Plus className="size-4" />
                    </span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
                  <p className="max-w-[60ch] px-[clamp(1.25rem,2vw,1.75rem)] pb-6 text-[15px] leading-relaxed text-navy-600">
                    <RichText
                      segments={item.answer}
                      linkClassName="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800"
                    />
                  </p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </SlideUp>
      </SiteContainer>
    </section>
  );
}
