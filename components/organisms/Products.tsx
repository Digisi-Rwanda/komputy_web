"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ExternalLink, FileText, LayoutGrid, LineChart, Settings, BarChart3 } from "lucide-react";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import { Badge } from "@/components/atoms/Badge";
import { ArrowLink } from "@/components/atoms/Button";
import { IconBox } from "@/components/atoms/IconBox";
import { MiniChart } from "@/components/molecules/MiniChart";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { products, steps } from "@/lib/content";
import { gsap, REDUCED, EASE_OUT } from "@/lib/gsap";
import { cn } from "@/lib/cn";

const migration = [
  ["Stage 1", "78%", "82%"],
  ["Stage 2", "15%", "13%"],
  ["Stage 3", "7%", "5%"],
];
const leases = [
  ["Kigali HQ", "RWF 412M", "RWF 38M"],
  ["Musanze branch", "RWF 96M", "RWF 9M"],
  ["Fleet · 24 vehicles", "RWF 188M", "RWF 21M"],
];

function Panel({ active }: { active: number }) {
  const p = products[active];
  const isLease = active === 1;
  const soon = p.status === "soon";
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <LayoutGrid className="size-4 text-blue" strokeWidth={1.75} aria-hidden />
        <span className="text-[0.95rem]">{isLease ? "Leases · Q3 2026 close" : soon ? `${p.short} · preview` : "ECL · Q3 2026 run"}</span>
        <span className={cn("px-1.5 py-0.5 font-mono text-[0.62rem] uppercase", soon ? "border border-ochre/50 bg-ochre-wash text-ochre-ink" : "bg-blue text-on-brand")}>
          {soon ? "Coming soon" : "Approved"}
        </span>
      </div>
      {soon ? (
      <div className="flex flex-1">
        <ul className="hidden w-28 shrink-0 flex-col gap-1 border-r border-line py-4 text-[0.72rem] sm:flex">
          {[["ECL", LineChart], ["Leases", FileText], ["Reports", BarChart3], ["Settings", Settings]].map(([l, I]) => {
            const Icon = I as typeof LineChart;
            const on = (l === "ECL" && !isLease) || (l === "Leases" && isLease);
            return (
              <li key={l as string} className={cn("flex items-center gap-2 px-4 py-2", on && "border-l-2 border-blue bg-wash text-blue")}>
                <Icon className="size-3.5" strokeWidth={1.75} aria-hidden />
                {l as string}
              </li>
            );
          })}
        </ul>
        <div className="grid flex-1 gap-3 p-4 text-[0.78rem] sm:grid-cols-[1.25fr_1fr]">
          <div className="border border-line p-4">
            <p className="text-[0.85rem]">{isLease ? "Right-of-use assets" : "Stage migration"}</p>
            <table className="mt-3 w-full font-mono text-[0.72rem]">
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="py-1.5 font-normal" />
                  <th className="py-1.5 text-right font-normal">{isLease ? "ROU" : "Q2"}</th>
                  <th className="py-1.5 text-right font-normal">{isLease ? "Depr." : "→ Q3"}</th>
                </tr>
              </thead>
              <tbody>
                {(isLease ? leases : migration).map(([a, b, c]) => (
                  <tr key={a} className="border-b border-line last:border-0">
                    <td className="py-2 font-sans">{a}</td>
                    <td className="py-2 text-right text-ink-2">{b}</td>
                    <td className="py-2 text-right">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border border-line p-4">
            <p className="text-[0.85rem]">{isLease ? "Liability by year" : "Staging by quarter"}</p>
            <ul className="mt-4 flex flex-col gap-3.5 font-mono text-[0.7rem]">
              {(isLease ? [["2026", 90], ["2027", 70], ["2028", 48]] : [["Q3", 82], ["Q2", 78], ["Q1", 74]]).map(([q, v]) => (
                <li key={q} className="grid grid-cols-[2.5em_1fr] items-center gap-2">
                  {q}
                  <span className="h-3 bg-wash">
                    <span className="block h-full bg-blue" style={{ width: `${v}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-line p-4 sm:col-span-2">
            <p className="text-[0.85rem]">{isLease ? "Lease liability · runoff" : "PD curve · Retail"}</p>
            <MiniChart dots className="mt-2 h-32 w-full" series={[isLease ? [96, 88, 79, 70, 60, 49, 38, 26, 14] : [4, 6, 7.5, 8, 9, 10, 11, 12, 13]]} />
          </div>
        </div>
      </div>
      ) : (
        // Live modules show the real app (captured from the seeded demo workspace), not a mock.
        <div className="relative min-h-[340px] flex-1 overflow-hidden bg-paper">
          <Image
            key={p.slug}
            src={isLease ? "/images/product/leases.webp" : "/images/product/ecl-results.webp"}
            alt={isLease ? "Komputy lease overview: liability, ROU assets, liability rundown and the October close checklist" : "Komputy ECL results for RUN-0008: total ECL, ECL by segment and stage split"}
            fill
            sizes="(min-width: 1024px) 680px, 100vw"
            className="object-cover object-top"
          />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-paper" />
        </div>
      )}
      <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[0.9rem]">
        {isLease ? "Register, schedules and month-end close in one place" : soon ? "Preview · in development" : "Run, compare and explain every quarter"}
        <span className="inline-flex size-7 items-center justify-center bg-blue text-on-brand">
          <ExternalLink className="size-3.5" strokeWidth={2} aria-hidden />
        </span>
      </div>
    </div>
  );
}

export function Products() {
  const [active, setActive] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const pick = (i: number) => {
    if (i === active) return;
    setActive(i);
    if (!window.matchMedia(REDUCED).matches)
      gsap.fromTo(panel.current!.firstElementChild, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE_OUT });
  };

  return (
    <Section id="products" label="Products">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            One workspace, <Hl>every standard</Hl> you report on.
          </ScrubWords>
        }
        intro="Start with the module you need today. Add the others when you are ready."
      />
      <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Reveal as="ul" stagger={0.07} className="border-t border-line">
            {products.map((p, i) => {
              const on = i === active;
              return (
                <li key={p.name} className="border-b border-line">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(i)}
                    onMouseEnter={() => pick(i)}
                    className={cn(
                      "relative flex w-full items-start gap-5 px-5 py-5 text-left transition-colors duration-300",
                      on ? "bg-wash" : "hover:bg-gutter",
                      p.status === "soon" && !on && "opacity-75",
                    )}
                  >
                    <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px] origin-top bg-blue transition-transform duration-500 ease-out-expo", on ? "scale-y-100" : "scale-y-0")} />
                    <IconBox icon={p.icon} tone={p.status === "soon" ? "ochre" : "blue"} className={on ? "bg-paper" : ""} />
                    <span className="flex-1 pt-1">
                      <span className="flex flex-wrap items-center gap-3">
                        <span className="font-display text-h3">{p.name}</span>
                        <Badge status={p.status} />
                      </span>
                      <span className={cn("grid transition-[grid-template-rows] duration-500 ease-out-expo", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                        <span className="overflow-hidden">
                          <span className="block pt-2 text-[0.95rem] text-ink-2">{p.detail}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </Reveal>
          <div className="mt-6 px-5">
            <ArrowLink href={products[active].href}>Explore {products[active].short}</ArrowLink>
          </div>
          <Reveal className="mt-14 px-5">
            <p className="font-mono text-[clamp(2.6rem,4vw,3.4rem)] leading-none tracking-tight">4 days <span className="text-coral">→</span> 1</p>
            <p className="mt-3 font-mono text-tag uppercase text-ink-2">Average ECL run, end to end</p>
          </Reveal>
        </div>
        <Reveal className="relative lg:col-span-7">
          <div ref={panel} className={cn("h-full border bg-paper", products[active].status === "soon" ? "border-ochre" : "border-ink/70")}>
            <Panel active={active} />
          </div>
        </Reveal>
      </div>
      {/* How it works, folded in: the same three steps every quarter */}
      <Reveal as="ol" stagger={0.08} aria-label="How it works" className="mt-16 grid border border-line md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.n} className={cn("flex gap-5 p-6", i && "border-t border-line md:border-t-0 md:border-l")}>
            <span className={cn("font-mono text-[1.6rem] leading-none", i === steps.length - 1 ? "text-coral" : "text-blue")}>{s.n}</span>
            <span>
              <span className="block font-display text-h3">{s.title}</span>
              <span className="mt-1.5 block font-mono text-[0.78rem] text-ink-2">{s.text}</span>
            </span>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
