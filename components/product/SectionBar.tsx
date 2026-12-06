"use client";
import { useRef, useState } from "react";
import { ButtonLink } from "@/components/atoms/Button";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Sticky in-page nav under the header; the section crossing mid-viewport is highlighted. */
export function SectionBar({
  items,
  trial,
}: {
  items: readonly { id: string; label: string }[];
  trial: string;
}) {
  const [active, setActive] = useState(items[0].id);
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      items.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el)
          ScrollTrigger.create({
            trigger: el,
            start: "top 45%",
            end: "bottom 45%",
            onToggle: (s) => s.isActive && setActive(id),
          });
      });
    },
    { scope: ref },
  );

  return (
    <nav
      ref={ref}
      aria-label="On this page"
      className="sticky top-[78px] z-40 flex items-center gap-6 border-b border-line bg-paper/95 px-5 backdrop-blur-sm sm:px-10 lg:px-sheet"
    >
      <ul className="-mb-px flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
        {items.map((it, i) => (
          <li key={it.id} className="flex shrink-0 items-center">
            {i > 0 && <span aria-hidden className="h-5 w-px bg-line" />}
            <a
              href={`#${it.id}`}
              aria-current={active === it.id ? "location" : undefined}
              className={cn(
                "flex h-14 items-center border-b-2 px-4 font-mono text-tag uppercase whitespace-nowrap transition-colors first:pl-0",
                i === 0 && "pl-0",
                active === it.id
                  ? "border-blue text-blue"
                  : "border-transparent text-ink-2 hover:text-ink",
              )}
            >
              {it.label}
            </a>
          </li>
        ))}
      </ul>
      <span className="hidden md:block"><ButtonLink href={trial} arrow className="h-10">Start trial</ButtonLink></span>
    </nav>
  );
}
