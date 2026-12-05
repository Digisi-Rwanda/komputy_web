"use client";
import Image from "next/image";
import { useRef } from "react";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Hl } from "@/components/atoms/Hl";
import { ButtonLink } from "@/components/atoms/Button";
import { RegMark } from "@/components/atoms/Section";
import { FloatingTag } from "@/components/molecules/FloatingTag";
import { RiseLines } from "@/components/motion/RiseLines";
import { LaptopDashboard } from "./LaptopDashboard";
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
        gsap.from("[data-draw]", { strokeDasharray: 600, strokeDashoffset: 600, duration: 1.6, ease: "power2.out", delay: 1.4, stagger: 0.15 });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-label="Introduction" className="relative overflow-hidden border-b border-line">
      <RegMark className="-bottom-1.5 -left-1.5" />
      <RegMark className="-right-1.5 -bottom-1.5" />
      <div data-terrain aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] lg:h-[88%]">
        <Image src="/images/hero/terrain.webp" alt="" fill priority sizes="100vw" className="object-cover object-bottom" />
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white to-transparent" />
        <span className="absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-white/80 to-transparent lg:block" />
      </div>

      <div className="relative grid gap-14 px-5 pt-16 pb-24 sm:px-10 lg:grid-cols-12 lg:gap-6 lg:px-16 lg:pt-24 lg:pb-32">
        <div className="relative z-10 lg:col-span-7">
          <div data-follow>
            <Eyebrow hollow>IFRS 9 · IFRS 16</Eyebrow>
          </div>
          <RiseLines className="mt-7 font-display text-display lg:text-[clamp(3.4rem,4.85vw,5.3rem)] lg:whitespace-nowrap">
            Your IFRS numbers,<br className="hidden lg:block" /> <Hl>auditor-ready in days,</Hl>
            <br className="hidden lg:block" /> not weeks.
          </RiseLines>
          <p data-follow className="mt-8 max-w-[40ch] text-lead text-ink-2">
            Expected credit loss and lease accounting in one secure workspace, with every figure traced to its source.
          </p>
          <div data-follow className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/sign-up" arrow>Start free trial</ButtonLink>
            <ButtonLink href="/contact?topic=demo" variant="outline" className="bg-white">Book a demo</ButtonLink>
          </div>
          <p data-follow className="mt-5 font-mono text-[0.78rem] text-ink-2">14-day trial · No card required</p>
        </div>

        <div className="relative lg:col-span-5 lg:-ml-10 lg:pt-56 xl:-ml-16">
          <div data-laptop className="relative mx-auto max-w-[640px]">
            <FloatingTag data-tag className="-top-12 left-[6%]">Audit trail on</FloatingTag>
            <FloatingTag data-tag className="-top-5 right-[4%]">IFRS 9 ready</FloatingTag>
            <FloatingTag data-tag check className="bottom-[16%] -left-2 sm:-left-8">Report signed off</FloatingTag>
            <LaptopDashboard />
          </div>
        </div>
      </div>
    </section>
  );
}
