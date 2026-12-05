"use client";
import Image from "next/image";
import { useRef } from "react";
import { Badge } from "@/components/atoms/Badge";
import { ButtonLink } from "@/components/atoms/Button";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { RegMark } from "@/components/atoms/Section";
import { Breadcrumb } from "@/components/molecules/Breadcrumb";
import { FloatingTag } from "@/components/molecules/FloatingTag";
import { RiseLines } from "@/components/motion/RiseLines";
import { H } from "./ui";
import { cta } from "@/lib/content";
import type { ProductCopy } from "@/lib/content/products/types";
import { gsap, useGSAP, REDUCED, EASE_OUT } from "@/lib/gsap";

/** Product hero: breadcrumb, h1, CTAs, laptop screen with three floating chips (Home hero recipe). */
export function ProductHero({
  p,
  crumb,
  screen,
}: {
  p: Pick<ProductCopy, "slug" | "eyebrow" | "h1" | "intro" | "trialLabel" | "note" | "chips">;
  crumb: string;
  screen: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        gsap.from("[data-follow]", {
          autoAlpha: 0,
          y: 24,
          duration: 0.8,
          ease: EASE_OUT,
          stagger: 0.08,
          delay: 0.95,
        });
        gsap.from("[data-laptop]", {
          autoAlpha: 0,
          y: 60,
          duration: 1.3,
          ease: EASE_OUT,
          delay: 0.7,
        });
        gsap.from("[data-tag]", {
          autoAlpha: 0,
          scale: 0.9,
          duration: 0.6,
          ease: "back.out(1.6)",
          stagger: 0.15,
          delay: 1.6,
        });
        gsap.from("[data-terrain]", {
          autoAlpha: 0,
          yPercent: 8,
          duration: 2,
          ease: EASE_OUT,
          delay: 0.2,
        });
        gsap.to("[data-terrain]", {
          yPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Introduction"
      className="relative overflow-hidden border-b border-line"
    >
      <RegMark className="-bottom-1.5 -left-1.5" />
      <RegMark className="-right-1.5 -bottom-1.5" />
      <div
        data-terrain
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] lg:h-[85%]"
      >
        <Image
          src="/images/hero/terrain.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom"
        />
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white to-transparent" />
        <span className="absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-white/85 to-transparent lg:block" />
      </div>

      <div className="relative grid gap-16 px-5 pt-10 pb-24 sm:px-10 lg:grid-cols-12 lg:gap-6 lg:px-sheet lg:pt-14 lg:pb-32">
        <div className="relative z-10 lg:col-span-6">
          <div data-follow>
            <Breadcrumb
              items={[
                { label: "Products", href: "/#products" },
                { label: crumb },
              ]}
            />
          </div>
          <div data-follow className="mt-12 flex items-center gap-3">
            <Eyebrow hollow>{p.eyebrow}</Eyebrow>
            <Badge status="live" />
          </div>
          <RiseLines className="mt-7 max-w-[14ch] font-display text-display lg:text-[clamp(3.2rem,4.6vw,4.9rem)]">
            <H h={p.h1} />
          </RiseLines>
          <p data-follow className="mt-8 max-w-[40ch] text-lead text-ink-2">
            {p.intro}
          </p>
          <div data-follow className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={cta.trial(p.slug)} arrow>
              {p.trialLabel}
            </ButtonLink>
            <ButtonLink href={cta.demo} variant="outline" className="bg-white">
              Book a demo
            </ButtonLink>
          </div>
          <p data-follow className="mt-5 font-mono text-[0.78rem] text-ink-2">
            {p.note}
          </p>
        </div>

        <div className="relative lg:col-span-6 lg:pt-40">
          <div data-laptop className="relative mx-auto max-w-[680px]">
            <FloatingTag data-tag className="-top-12 left-[8%]">
              {p.chips[0]}
            </FloatingTag>
            <FloatingTag data-tag className="-top-4 right-0 sm:-right-4">
              {p.chips[1]}
            </FloatingTag>
            <FloatingTag data-tag className="bottom-[14%] -left-1 sm:-left-8">
              {p.chips[2]}
            </FloatingTag>
            {screen}
          </div>
        </div>
      </div>
    </section>
  );
}
