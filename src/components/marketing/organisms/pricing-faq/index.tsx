"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { pricingFaq } from "@/content/pages/pricing";
import { RichText } from "@/components/marketing/molecules/rich-text";

/** FAQ accordion closing the pricing page. */
export function PricingFaq({ content = pricingFaq }: { content?: typeof pricingFaq }) {
  return (
    <div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-t border-b-0">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto">
        <div className="border-grid-border pointer-events-none absolute inset-0 border-x [mask-image:linear-gradient(black,transparent)]" />
        <div className="mx-auto w-full px-3 lg:px-10 relative max-w-screen-md py-6 sm:py-20">
          <h2 className="font-display mb-10 text-3xl font-medium text-neutral-900 sm:text-4xl">{content.title}</h2>
          <Accordion.Root type="single" collapsible className="px-3 sm:px-0">
            {content.items.map((item) => (
              <Accordion.Item key={item.question} value={item.question} className="border-b border-b-slate-200 py-3 last:border-none">
                <Accordion.Header className="flex">
                  <Accordion.Trigger className="flex flex-1 items-center justify-between font-medium transition-all sm:text-lg [&[data-state=open]>svg]:rotate-45 py-4">
                    <h3 className="text-left text-base text-neutral-800">{item.question}</h3>
                    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-none transition-transform duration-300">
                      <g fill="currentColor">
                        <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" x1="9" x2="9" y1="3.25" y2="14.75" />
                        <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" x1="3.25" x2="14.75" y1="9" y2="9" />
                      </g>
                    </svg>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-base text-neutral-500 transition-all">
                  {/* answer markup isn't in the server HTML; approximated */}
                  <div className="pb-4 pt-0">
                    <p>
                      <RichText
                        segments={item.answer}
                        linkClassName="font-medium text-neutral-500 underline transition-colors hover:text-neutral-600"
                      />
                    </p>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </div>
    </div>
  );
}
