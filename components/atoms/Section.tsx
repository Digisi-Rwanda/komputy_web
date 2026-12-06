import { cn } from "@/lib/cn";

type Props = {
  id?: string;
  className?: string;
  inner?: string;
  tone?: "paper" | "navy" | "blue";
  children: React.ReactNode;
  label?: string;
};
/** One band of the ruled sheet: bottom hairline and padded content column. */
export function Section({ id, className, inner, tone = "paper", label, children }: Props) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cn(
        "relative border-b border-line",
        tone === "navy" && "bg-navy text-white",
        tone === "blue" && "tone-teal bg-[linear-gradient(120deg,var(--color-blue),var(--color-brand-light))] text-on-brand",
        className,
      )}
    >
      {/* `inner` adds to the horizontal padding and replaces the default vertical padding (cn doesn't merge conflicts) */}
      <div className={cn("px-5 sm:px-10 lg:px-sheet", inner ?? "py-[90px] lg:py-[130px]")}>{children}</div>
    </section>
  );
}

/** Heading + intro paragraph split used at the top of most sections. */
export function SectionHead({ title, intro, className }: { title: React.ReactNode; intro?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
      <div className="lg:col-span-7">{title}</div>
      {intro && <p className="max-w-[44ch] text-lead text-ink-2 lg:col-span-5 lg:pb-1">{intro}</p>}
    </div>
  );
}
