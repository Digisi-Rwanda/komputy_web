import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

type Stat = { value: number; prefix?: string; suffix?: string; label: string; note?: string };

/** Shared-border row of 3-4 big mono stats on the blue wash (product outcomes, about, pricing). */
export function StatsBand({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <Reveal stagger={0.08} className={cn("grid border border-line-blue bg-wash sm:grid-cols-2", stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4", className)}>
      {stats.map((s, i) => (
        <div key={s.label} className={cn("p-8 lg:p-10", i > 0 && "border-t border-line-blue sm:[&:nth-child(2)]:border-t-0 lg:border-t-0 lg:border-l")}>
          <p className="font-mono text-[clamp(2rem,3.2vw,2.8rem)] leading-none tracking-tight">
            {s.prefix}
            <Counter value={s.value} suffix={s.suffix} />
          </p>
          <p className="mt-3 font-mono text-tag uppercase text-ink">{s.label}</p>
          {s.note && <p className="mt-2 text-[0.9rem] text-ink-2">{s.note}</p>}
        </div>
      ))}
    </Reveal>
  );
}
