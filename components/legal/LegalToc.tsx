"use client";
import { useState } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Sticky numbered contents with scroll-spy (no motion, so nothing to disable under reduced motion). */
export function LegalToc({ sections }: { sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  useGSAP(() => {
    const triggers = sections.map((s) =>
      ScrollTrigger.create({ trigger: `#${s.id}`, start: "top 40%", end: "bottom 40%", onToggle: (self) => self.isActive && setActive(s.id) }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, [sections]);
  return (
    <nav aria-label="Contents" className="lg:sticky lg:top-24">
      <p className="border-b border-line pb-4 font-mono text-tag uppercase">Contents</p>
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              className={cn("flex min-h-11 items-center gap-4 border-b border-l-2 border-b-line py-2.5 pr-3 pl-4 transition-colors hover:text-blue", active === s.id ? "border-l-blue bg-wash" : "border-l-transparent")}
            >
              <span className="font-mono text-tag text-blue">{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
      <p className="mt-6 font-mono text-[0.72rem] uppercase text-muted">
        Questions? <a href="mailto:legal@komputy.com" className="text-ink hover:text-blue">legal@komputy.com</a>
      </p>
    </nav>
  );
}
