import { ShieldCheck } from "@/components/icons/nucleo/shield-check";
import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { SectionArc } from "@/components/marketing/atoms/section-arc";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { aboutValuesContent } from "@/content/pages/about";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

/**
 * About values: a mint-250 band curved at both edges (convex top, concave bottom hanging into the white team section),
 * products-style header, four cards with text on top and a photo in the bottom half; Traceable is the navy card.
 */
export function AboutValues({
  content = aboutValuesContent,
}: {
  content?: typeof aboutValuesContent;
}) {
  return (
    <section className="relative z-10 bg-mint-250">
      <SectionArc className="absolute inset-x-0 bottom-full h-[clamp(28px,4vw,64px)] text-mint-250" />
      <SectionArc
        flip
        className="absolute inset-x-0 top-full h-[clamp(28px,4vw,64px)] text-mint-250"
      />

      <SiteContainer className="pb-[clamp(3rem,6vw,5rem)] pt-[clamp(1.5rem,3vw,3rem)]">
        <SlideUp className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <Eyebrow>{content.label}</Eyebrow>
            <h2 className="font-display mt-4 text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
              {content.title}
            </h2>
          </div>
          <p className="max-w-[26rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.15rem)] leading-relaxed text-navy-600">
            {content.description}
          </p>
        </SlideUp>

        <ul className="mt-[clamp(2.5rem,4vw,3.5rem)] grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {content.values.map((v, i) => {
            const dark = "featured" in v && v.featured;
            return (
              <li key={v.title}>
                <SlideUp
                  delay={i * 80}
                  className={cn(
                    "group flex h-full flex-col rounded-[28px] p-2.5 ring-1 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                    dark
                      ? "bg-navy-900 ring-navy-900 shadow-[0_30px_60px_-30px_rgba(11,45,77,0.6)]"
                      : "bg-pure-white ring-navy-900/5 shadow-[0_18px_40px_-30px_rgba(11,45,77,0.35)] hover:shadow-[0_26px_50px_-30px_rgba(11,45,77,0.45)]",
                  )}
                >
                  <div className="flex flex-1 flex-col px-4 pb-6 pt-5">
                    <div className="flex items-start justify-between gap-4">
                      <h3
                        className={cn(
                          "text-[20px] font-semibold tracking-[-0.01em]",
                          dark ? "text-pure-white" : "text-navy-900",
                        )}
                      >
                        {v.title}
                      </h3>
                      <span
                        aria-hidden
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none",
                          dark
                            ? "bg-brand-500 text-navy-950"
                            : "bg-mint-100 text-navy-900",
                        )}
                      >
                        <ArrowUpRight className="size-4" />
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-3 text-[15px] leading-relaxed",
                        dark ? "text-navy-200" : "text-navy-600",
                      )}
                    >
                      {v.description}
                    </p>
                  </div>
                  <div className="relative aspect-[10/7] overflow-hidden rounded-[20px] bg-mint-200">
                    <Image
                      src={v.image}
                      alt={v.alt}
                      fill
                      sizes="(min-width:1280px) 24vw, (min-width:768px) 48vw, 95vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    {/* light teal wash so the four photos read as one set */}
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-brand-600/[0.08] mix-blend-multiply"
                    />
                  </div>
                </SlideUp>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 flex items-center justify-center gap-2 text-[14px] font-medium text-navy-700">
          <ShieldCheck className="size-4 text-brand-700" />
          {content.backedBy}
        </p>
      </SiteContainer>
    </section>
  );
}
