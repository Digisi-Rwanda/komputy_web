import { cn } from "@/lib/cn";

/** "+" registration mark sitting on a sheet edge. */
export function RegMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-10 size-3 text-mark", className)}>
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current" />
    </span>
  );
}

type Props = {
  id?: string;
  className?: string;
  inner?: string;
  tone?: "paper" | "navy" | "blue";
  marks?: boolean;
  children: React.ReactNode;
  label?: string;
};
/** One band of the ruled sheet: bottom hairline, "+" marks at the top corners, padded content column. */
export function Section({ id, className, inner, tone = "paper", marks = true, label, children }: Props) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cn(
        "relative border-b border-line",
        tone === "navy" && "bg-navy text-white",
        tone === "blue" && "bg-blue text-white",
        className,
      )}
    >
      {marks && (
        <>
          <RegMark className="-top-1.5 -left-1.5" />
          <RegMark className="-top-1.5 -right-1.5" />
        </>
      )}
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
