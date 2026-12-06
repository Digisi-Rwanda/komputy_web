import Image from "next/image";
import { Quote } from "lucide-react";
import { RegMark } from "@/components/atoms/Section";
import { cn } from "@/lib/cn";

type T = { name: string; role: string; org: string; photo: string; quote: string };

/** Halftone portrait card; the active card expands with the dark quote panel. */
export function TestimonialCard({ t, active, onSelect }: { t: T; active: boolean; onSelect: () => void }) {
  return (
    <article
      className={cn(
        "relative flex min-h-[340px] flex-col overflow-hidden border border-line bg-paper transition-[flex-grow] duration-700 ease-out-expo",
        active ? "grow-[2.2]" : "grow cursor-pointer",
      )}
      onClick={active ? undefined : onSelect}
    >
      <RegMark className="top-0 left-0" />
      <RegMark className="top-0 right-0" />
      <header className="relative z-10 p-5">
        <h3 className="font-display text-h3">{t.name}</h3>
        <p className="mt-1 font-mono text-[0.72rem] uppercase text-ink-2">{t.role}</p>
      </header>
      <div className={cn("absolute bottom-0 h-[78%] w-[300px] max-w-full", active ? "left-0" : "left-1/2 -translate-x-1/2")}>
        {/* shortcut: AI-generated placeholder portraits; replace with real customers (with consent) */}
        <Image src={t.photo} alt={`Portrait of ${t.name}`} fill sizes="300px" className="object-contain object-bottom" />
      </div>
      <blockquote
        aria-hidden={!active}
        className={cn(
          "relative z-10 mt-auto mb-5 ml-auto w-[min(100%,330px)] bg-ink p-6 text-on-ink transition-[opacity,transform] duration-500 ease-out-expo max-sm:mr-0 sm:mr-5",
          active ? "translate-y-0 opacity-100 delay-200" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <Quote className="size-6 fill-blue text-blue" strokeWidth={0} aria-hidden />
        <p className="mt-3 text-[1rem] leading-snug">“{t.quote}”</p>
        <footer className="mt-4 font-mono text-[0.7rem] uppercase text-on-ink/60">{t.org}</footer>
      </blockquote>
    </article>
  );
}
