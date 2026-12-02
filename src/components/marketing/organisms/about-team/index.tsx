"use client";

import { LinkedIn } from "@/components/icons/linkedin";
import { Twitter } from "@/components/icons/twitter";
import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { aboutTeamContent } from "@/content/pages/about";
import { useScrollRow } from "@/lib/use-scroll-row";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const network = {
  linkedin: { label: "LinkedIn", Icon: LinkedIn },
  x: { label: "X", Icon: Twitter },
};

/**
 * About team: header with arrow buttons, then a sideways scroll-snap row of portrait cards (the next one always peeks).
 * One card is open at a time (the first by default): it turns into a navy panel with an avatar, bio and social links.
 */
export function AboutTeam({
  content = aboutTeamContent,
}: {
  content?: typeof aboutTeamContent;
}) {
  const { row, edge, scroll } = useScrollRow<HTMLUListElement>(20);
  const [open, setOpen] = useState(0);

  return (
    <section
      id="team"
      className="scroll-mt-24 bg-pure-white pb-[clamp(5rem,9vw,8rem)] pt-[clamp(5rem,9vw,8rem)]"
    >
      <SiteContainer>
        <SlideUp className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <Eyebrow>{content.label}</Eyebrow>
            <h2 className="font-display mt-4 text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
              {content.title}
            </h2>
          </div>
          <div className="flex items-end justify-between gap-8">
            <p className="max-w-[24rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.15rem)] leading-relaxed text-navy-600">
              {content.description}
            </p>
            <div className="flex shrink-0 gap-2">
              {([-1, 1] as const).map((d) => {
                const Icon = d < 0 ? ArrowLeft : ArrowRight;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-label={d < 0 ? "Previous people" : "Next people"}
                    disabled={d < 0 ? edge.start : edge.end}
                    onClick={() => scroll(d)}
                    className="flex size-11 items-center justify-center rounded-full bg-navy-900 text-pure-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:bg-navy-900/10 disabled:text-navy-900/30"
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </SlideUp>

        <ul
          ref={row}
          className="-mx-[clamp(1rem,4vw,5rem)] mt-[clamp(2.5rem,4vw,3.5rem)] flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,5rem)] gap-5 overflow-x-auto px-[clamp(1rem,4vw,5rem)] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {content.members.map((m, i) => {
            const isOpen = open === i;
            const label = `${m.name}, ${m.role}`;
            return (
              <li
                key={m.photo}
                className="relative aspect-[3/4] w-[78%] shrink-0 snap-start overflow-hidden rounded-[28px] bg-mint-200 sm:w-[44%] lg:w-[29%] 2xl:w-[22%]"
              >
                {/* closed: portrait with name and role over a navy fade */}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`${label}: show profile`}
                  onClick={() => setOpen(i)}
                  tabIndex={isOpen ? -1 : 0}
                  className={cn(
                    "group absolute inset-0 text-left transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-500 motion-reduce:transition-none",
                    isOpen && "pointer-events-none opacity-0",
                  )}
                >
                  <Image
                    src={m.photo}
                    alt={m.name}
                    fill
                    sizes="(min-width:1536px) 22vw, (min-width:1024px) 29vw, (min-width:640px) 44vw, 78vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-950/85 to-transparent"
                  />
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-pure-white/85 px-3 py-1 text-[12px] font-semibold text-navy-900 opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Plus className="size-3" />
                    View profile
                  </span>
                  <span className="absolute inset-x-5 bottom-5 flex flex-col">
                    <span className="text-[18px] font-semibold text-pure-white">
                      {m.name}
                    </span>
                    <span className="text-[14px] text-navy-200">{m.role}</span>
                  </span>
                </button>

                {/* open: navy profile panel */}
                <div
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className={cn(
                    "absolute inset-0 flex flex-col bg-navy-900 p-[clamp(1.25rem,2vw,1.75rem)] transition-opacity duration-200 motion-reduce:transition-none",
                    !isOpen && "pointer-events-none opacity-0",
                  )}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-brand-500/20 blur-3xl"
                  />
                  <div className="relative size-14 overflow-hidden rounded-full ring-2 ring-brand-400">
                    <Image
                      src={m.photo}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="mt-5 text-[20px] font-semibold text-pure-white">
                    {m.name}
                  </h3>
                  <p className="mt-1 text-[14px] font-medium text-brand-300">
                    {m.role}
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-navy-200">
                    {m.bio}
                  </p>
                  <div className="mt-auto flex gap-2 pt-6">
                    {m.socials.map((s) => {
                      const { label: name, Icon } = network[s.network];
                      return (
                        <a
                          key={s.network}
                          href={s.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${m.name} on ${name}`}
                          className="flex size-10 items-center justify-center rounded-full bg-pure-white/10 text-pure-white ring-1 ring-pure-white/15 transition-colors hover:bg-brand-500 hover:text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                        >
                          <Icon className="size-4 text-current" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </SiteContainer>
    </section>
  );
}
