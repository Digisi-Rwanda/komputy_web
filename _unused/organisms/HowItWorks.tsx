"use client";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Section, SectionHead, RegMark } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import { PipelineArt } from "@/components/molecules/PipelineArt";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Reveal } from "@/components/motion/Reveal";
import { steps } from "@/lib/content";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  // Brik "use-cases" switcher: the row crossing the middle of the viewport becomes active
  useGSAP(
    () => {
      list.current!.querySelectorAll("li").forEach((li, i) =>
        ScrollTrigger.create({ trigger: li, start: "top 62%", end: "bottom 62%", onToggle: (s) => s.isActive && setActive(i) }),
      );
    },
    { scope: list },
  );

  return (
    <Section id="how" label="How it works">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            From raw data to <Hl>signed-off</Hl> numbers.
          </ScrubWords>
        }
        intro="Three steps, the same every quarter. Nothing happens off the record."
      />
      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal className="relative border border-line bg-paper p-6 lg:sticky lg:top-28">
            <RegMark className="-top-1.5 -left-1.5" />
            <RegMark className="-top-1.5 -right-1.5" />
            <RegMark className="-bottom-1.5 -left-1.5" />
            <RegMark className="-right-1.5 -bottom-1.5" />
            <PipelineArt active={active} className="w-full" />
            <p className="mt-2 font-mono text-tag uppercase text-ink-2" aria-live="polite">
              Step {steps[active].n} · {steps[active].title}
            </p>
          </Reveal>
        </div>
        <ol ref={list} className="flex flex-col gap-3 lg:col-span-6 lg:py-16">
          {steps.map((s, i) => (
            <li
              key={s.n}
              className={cn(
                "group flex items-center gap-6 border p-6 transition-colors duration-500 lg:min-h-[150px]",
                active === i ? "border-ink bg-ink text-on-ink" : "border-line bg-paper text-ink",
              )}
            >
              <span className={cn("font-mono text-[2rem] leading-none transition-colors", active === i ? "text-on-ink/45" : "text-mark")}>{s.n}</span>
              <span className={cn("w-px self-stretch", active === i ? "bg-on-ink/25" : "bg-line")} aria-hidden />
              <span className="flex-1">
                <span className="block font-display text-h3">{s.title}</span>
                <span className={cn("mt-1.5 block font-mono text-[0.78rem]", active === i ? "text-on-ink/70" : "text-ink-2")}>{s.text}</span>
              </span>
              <span className={cn("inline-flex size-9 shrink-0 items-center justify-center transition-colors", active === i ? "bg-blue text-on-brand" : "bg-wash text-blue")}>
                <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
