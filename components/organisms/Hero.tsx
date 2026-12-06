"use client";
import Image from "next/image";
import { useRef } from "react";
import { Hl } from "@/components/atoms/Hl";
import { ButtonLink } from "@/components/atoms/Button";
import { FloatingTag } from "@/components/molecules/FloatingTag";
import { RiseLines } from "@/components/motion/RiseLines";
import { Chip } from "@/components/atoms/Badge";
import { trust } from "@/lib/content";
import { gsap, useGSAP, REDUCED, EASE_OUT } from "@/lib/gsap";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        // Brik "follow-rise": everything after the headline lands once the lines are up
        gsap.from("[data-follow]", { autoAlpha: 0, y: 24, duration: 0.8, ease: EASE_OUT, stagger: 0.08, delay: 0.95 });
        gsap.from("[data-laptop]", { autoAlpha: 0, y: 60, duration: 1.3, ease: EASE_OUT, delay: 0.7 });
        gsap.from("[data-tag]", { autoAlpha: 0, scale: 0.9, duration: 0.6, ease: "back.out(1.6)", stagger: 0.15, delay: 1.6 });
        gsap.from("[data-terrain]", { autoAlpha: 0, yPercent: 8, duration: 2, ease: EASE_OUT, delay: 0.2 });
        gsap.to("[data-terrain]", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-label="Introduction" className="relative overflow-hidden border-b border-line lg:h-[max(640px,calc(100svh-78px))]">
      {/* soft mint light from the top: hero stays on the light end of the palette */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-[radial-gradient(70%_100%_at_50%_0%,var(--color-glow),transparent_70%)]" />
      <div data-terrain aria-hidden className="pointer-events-none absolute inset-x-0 top-[30%] bottom-0">
        <Image src="/images/hero/terrain.webp" alt="" fill priority sizes="100vw" className="object-cover object-bottom" />
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-paper to-transparent" />
      </div>

      {/* Stacked hero: centred copy on top, a real product screenshot below that sinks into the terrain. */}
      <div className="relative px-5 pt-14 sm:px-10 lg:px-sheet lg:pt-[72px]">
        <div className="relative z-10 mx-auto flex max-w-[1080px] flex-col items-center text-center">
          <RiseLines className="font-display text-[clamp(2.4rem,6.5vw,3.2rem)] leading-[1.02] tracking-[-0.035em] lg:text-[clamp(3rem,3.9vw,4.1rem)]">
            Your IFRS numbers, <Hl>auditor-ready</Hl><br className="hidden sm:block" /> <Hl tone="coral">in days,</Hl> not weeks.
          </RiseLines>
          <p data-follow className="mt-5 max-w-[62ch] text-lead text-ink-2">
            Expected credit loss and lease accounting in one secure workspace, with every figure traced to its source.
          </p>
          <div data-follow className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href="/sign-up" arrow>Start free trial</ButtonLink>
            <ButtonLink href="/contact?topic=demo" variant="outline" className="bg-paper">Book a demo</ButtonLink>
          </div>
          <p data-follow className="mt-3 font-mono text-[0.78rem] text-ink-2">14-day trial · No card required</p>
          {/* trust chips (was the separate Trust strip section) */}
          <ul data-follow aria-label="Built for regulated finance teams" className="mt-6 hidden flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[0.74rem] text-ink-2 md:flex">
            {trust.map((t, i) => (
              <li key={t.chip} className="flex items-center gap-2"><Chip tone={(["blue", "navy", "ochre"] as const)[i % 3]}>{t.chip}</Chip>{t.text}</li>
            ))}
          </ul>
        </div>

        <div data-laptop className="relative mx-auto mt-10 max-w-[1120px] lg:mt-12">
          <FloatingTag data-tag className="-top-5 left-[4%] hidden sm:flex">Audit trail on</FloatingTag>
          <FloatingTag data-tag tone="ochre" className="top-[18%] -right-3 hidden sm:flex lg:-right-10">IFRS 9 ready</FloatingTag>
          <FloatingTag data-tag check tone="coral" className="top-[46%] -left-3 hidden sm:flex lg:-left-10">Report signed off</FloatingTag>
          <div className="relative overflow-hidden border border-line bg-paper shadow-[0_30px_90px_-30px_var(--color-glow)]">
            <Image
              src="/images/hero/app-ecl.webp"
              alt="Komputy ECL overview: total ECL for the signed-off Q3 run, stage split and reconciliation 7 of 7 passed"
              width={2880}
              height={1800}
              priority
              sizes="(min-width: 1280px) 1120px, 100vw"
              className="block h-auto w-full"
            />
          </div>
        </div>
        <div className="h-16 lg:hidden" />
      </div>
      {/* Hero fits the viewport: the screenshot runs past the fold and dissolves into the terrain at the bottom edge */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] lg:h-[22%] bg-gradient-to-b from-transparent via-paper/70 to-paper" />
    </section>
  );
}
