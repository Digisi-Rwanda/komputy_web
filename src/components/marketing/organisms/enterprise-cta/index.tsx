import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { EnterpriseContactForm } from "@/components/marketing/molecules/enterprise-contact-form";
import { enterpriseCta, type EnterpriseCtaContent } from "@/content/pages/enterprise";
import { Check } from "lucide-react";

/** The whole /enterprise page: pitch and 4 points on the left, the demo request form on the right. */
export function EnterpriseCta({ content = enterpriseCta }: { content?: EnterpriseCtaContent }) {
  return (
    <section id="contact" className="relative scroll-mt-24 bg-neutral-900 px-4">
      <div className="relative mx-auto max-w-grid-width">
        <div className="pointer-events-none absolute inset-0 border-x border-white/5 [mask-image:linear-gradient(black,transparent)]">
          <GridPattern cellSize={60} className="text-white/10" />
        </div>
        <div className="relative grid grid-cols-1 gap-12 px-4 py-20 sm:px-10 lg:grid-cols-2 lg:py-28">
          <SlideUp>
            <h1 className="text-balance font-display text-4xl font-medium text-neutral-50 sm:text-5xl sm:leading-[1.15]">{content.title}</h1>
            <p className="mt-4 max-w-md text-pretty text-lg text-neutral-400">{content.description}</p>
            <ul className="mt-10 flex flex-col gap-6">
              {content.points.map((p) => (
                <li key={p.title} className="flex gap-3">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-neutral-300" />
                  <div>
                    <h2 className="text-sm font-medium text-neutral-50">{p.title}</h2>
                    <p className="mt-1 text-sm text-neutral-400">{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </SlideUp>
          <SlideUp delay={150} className="rounded-xl bg-gradient-to-b from-[#2D2D2D] via-transparent to-transparent p-px">
            <div className="rounded-[11px] bg-gradient-to-b from-[#0B2D4D] to-transparent p-2 sm:p-4">
              <EnterpriseContactForm content={content.form} />
            </div>
          </SlideUp>
        </div>
      </div>
    </section>
  );
}
