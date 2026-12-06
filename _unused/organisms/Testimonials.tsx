"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import { TestimonialCard } from "@/components/molecules/TestimonialCard";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Reveal } from "@/components/motion/Reveal";
import { testimonials } from "@/lib/content";
import { cn } from "@/lib/cn";

export function Testimonials() {
  const [i, setI] = useState(0);
  const n = testimonials.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  // gentle autoplay, paused for reduced motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 9000);
    return () => clearInterval(t);
  }, [i, n]);

  return (
    <Section label="Testimonials">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            Trusted by teams who <Hl>sign</Hl> the numbers.
          </ScrubWords>
        }
        intro="Finance and risk leaders use Komputy to close faster and answer auditors with evidence."
      />
      <Reveal className="mt-16">
        {/* desktop: expanding cards */}
        <div className="hidden gap-4 md:flex" aria-live="polite">
          {testimonials.map((t, k) => (
            <TestimonialCard key={t.name} t={t} active={k === i} onSelect={() => setI(k)} />
          ))}
        </div>
        {/* mobile: one card at a time */}
        <div className="flex md:hidden" aria-live="polite">
          <TestimonialCard t={testimonials[i]} active onSelect={() => {}} />
        </div>
        <div className="mt-8 flex items-center justify-between">
          <div className="flex gap-2.5" role="tablist" aria-label="Choose testimonial">
            {testimonials.map((t, k) => (
              <button
                key={t.name}
                role="tab"
                aria-selected={k === i}
                aria-label={t.name}
                onClick={() => setI(k)}
                className={cn("h-3 transition-[width,background-color] duration-500 ease-out-expo", k === i ? "w-8 bg-blue" : "w-3 bg-line-blue hover:bg-blue-soft")}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="inline-flex size-11 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-on-ink">
              <ArrowLeft className="size-4" strokeWidth={1.75} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="inline-flex size-11 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-on-ink">
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
