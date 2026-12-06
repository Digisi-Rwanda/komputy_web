"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

/** Ruled accordion. One open at a time; native buttons + aria-expanded. */
export function Faq({ items, className }: { items: { q: string; a: React.ReactNode }[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <ul className={cn("border-t border-line", className)}>
      {items.map((it, i) => {
        const on = open === i;
        return (
          <li key={it.q} className={cn("border-b border-line border-l-2 transition-[padding,border-color] duration-300", on ? "border-l-coral pl-4" : "border-l-transparent")}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left font-display text-h3 transition-colors hover:text-blue"
              >
                {it.q}
                <span className={cn("inline-flex size-8 shrink-0 items-center justify-center border transition-[transform,background-color,color] duration-300", on ? "rotate-45 border-coral-ink bg-coral-ink text-white" : "border-line text-ink")}>
                  <Plus className="size-4" strokeWidth={1.75} aria-hidden />
                </span>
              </button>
            </h3>
            <div id={`${id}-${i}`} className={cn("grid transition-[grid-template-rows] duration-500 ease-out-expo", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <div className="max-w-[68ch] pb-6 text-[1rem] leading-relaxed text-ink-2">{it.a}</div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
