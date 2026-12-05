"use client";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Reveal } from "@/components/motion/Reveal";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import { cn } from "@/lib/cn";

function Card({ title, text, blue, children }: { title: string; text: string; blue?: boolean; children: React.ReactNode }) {
  return (
    <article className={cn("group flex flex-col border", blue ? "border-blue bg-blue text-white" : "border-line bg-white")}>
      <div className="flex items-start justify-between gap-4 p-6">
        <div>
          <h3 className="font-display text-h3">{title}</h3>
          <p className={cn("mt-2 text-[0.95rem]", blue ? "text-white/80" : "text-ink-2")}>{text}</p>
        </div>
        <span className={cn("inline-flex size-7 shrink-0 items-center justify-center transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5", blue ? "bg-white/15" : "bg-blue text-white")}>
          <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
        </span>
      </div>
      <div className={cn("mt-auto flex min-h-[150px] items-center border-t px-6 py-6", blue ? "border-white/20" : "border-line")}>{children}</div>
    </article>
  );
}

export function AuditorFeatures() {
  const tree = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`not ${REDUCED}`, () => {
      gsap.from(tree.current!.querySelectorAll("path"), {
        strokeDasharray: 120,
        strokeDashoffset: 120,
        duration: 1.1,
        ease: "power2.out",
        stagger: 0.12,
        scrollTrigger: { trigger: tree.current, start: "top 85%", once: true },
      });
    });
  });

  return (
    <Section label="Built for auditors">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            Built for the people who <Hl>audit</Hl> your numbers.
          </ScrubWords>
        }
        intro="Every run is versioned, every change has a reason, every figure has a source."
      />
      <Reveal stagger={0.1} className="mt-16 grid gap-4 lg:grid-cols-3">
        <Card title="Every number traceable" text="Click a figure, see the rows behind it.">
          <div className="flex w-full items-center">
            <span className="border border-ink px-3 py-2 font-mono text-[0.85rem]">RWF 4.21B</span>
            <svg ref={tree} viewBox="0 0 60 90" className="h-[90px] w-[60px] shrink-0" aria-hidden>
              <path d="M0 45 H20 V12 H60" fill="none" stroke="#2F5BEA" strokeWidth="1.5" />
              <path d="M20 45 H60" fill="none" stroke="#2F5BEA" strokeWidth="1.5" />
              <path d="M20 45 V78 H60" fill="none" stroke="#2F5BEA" strokeWidth="1.5" />
            </svg>
            <ul className="flex flex-col gap-[18px] text-[0.85rem]">
              {["GL Entry", "Bank Statement", "Audit File"].map((x) => (
                <li key={x} className="flex items-center gap-2">
                  <span className="size-2 bg-blue" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Card>
        <Card blue title="Maker-checker sign-off" text="Nothing is final until a second person approves.">
          <div className="flex w-full items-center gap-3">
            {["MK", "JN"].map((x) => (
              <span key={x} className="inline-flex size-11 items-center justify-center bg-white/90 font-mono text-[0.8rem] text-blue">{x}</span>
            ))}
            <span className="h-px flex-1 bg-white/50" aria-hidden />
            <span className="bg-white px-4 py-3 font-mono text-[0.8rem] uppercase text-ink">Approved</span>
          </div>
        </Card>
        <Card title="Versioned runs" text="Compare any two quarters side by side.">
          <div className="flex w-full items-center justify-between gap-4">
            <ul className="flex flex-col gap-2.5 text-[0.85rem]">
              {["Run v3 · Q3 2026", "Run v2 · Q2 2026", "Run v1 · Q1 2026"].map((x) => (
                <li key={x} className="flex items-center gap-2">
                  <span className="size-2 bg-blue" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
            <span className="border border-ink px-3 py-2.5 font-mono text-[0.75rem] uppercase">Compare</span>
          </div>
        </Card>
      </Reveal>
    </Section>
  );
}
