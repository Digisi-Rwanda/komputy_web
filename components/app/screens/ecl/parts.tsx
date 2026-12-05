import Link from "next/link";
import { cn } from "@/lib/cn";
import { Label } from "@/components/app/atoms/Misc";
import { PlusMarks } from "@/components/app/atoms/Frame";

export function EclHeader({
  title,
  sub,
  actions,
}: {
  title: string;
  sub: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <Label>IFRS 9</Label>
        <h1 className="mt-1.5 font-display text-[30px] leading-tight tracking-[-0.03em] text-ink">
          {title}
        </h1>
        <p className="mt-1 font-ui text-sm text-body">{sub}</p>
      </div>
      <div className="flex items-center gap-3">{actions}</div>
    </header>
  );
}

const TABS = [
  ["Overview", "/ecl"],
  ["Runs", "/ecl/runs"],
  ["Results", "/ecl/results"],
] as const;

/** Overview/Runs/Results as links. `boxed` = ink segmented look (P08/P09), else underline (P10). */
export function EclTabs({
  active,
  boxed,
  right,
}: {
  active: "/ecl" | "/ecl/runs" | "/ecl/results";
  boxed?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "mt-5 flex items-end justify-between gap-4",
        !boxed && "border-b border-line",
      )}
    >
      <nav
        aria-label="ECL sections"
        className={cn("flex", boxed ? "border border-line-2" : "gap-2")}
      >
        {TABS.map(([l, href]) => {
          const on = href === active;
          return (
            <Link
              key={href}
              href={href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "grid h-9 place-items-center px-4 font-mono text-[0.75rem] tracking-[0.06em] uppercase focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue",
                boxed
                  ? on
                    ? "bg-tile text-white"
                    : "border-l border-line-2 bg-fill text-ink first:border-l-0 hover:bg-white"
                  : cn(
                      "-mb-px border-b-2",
                      on
                        ? "border-blue text-ink"
                        : "border-transparent text-body hover:text-ink",
                    ),
              )}
            >
              {l}
            </Link>
          );
        })}
      </nav>
      {right}
    </div>
  );
}

/** A grid cell sharing hairlines with its neighbours, with + marks at the corners. */
export function Cell({
  title,
  sub,
  right,
  className,
  children,
  as: As = "section",
}: {
  title?: React.ReactNode;
  sub?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  as?: "section" | "div";
}) {
  return (
    <As
      className={cn(
        "relative flex min-w-0 flex-col border border-line bg-white p-5",
        className,
      )}
    >
      <PlusMarks />
      {(title || right) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title && <Label as="h2">{title}</Label>}
            {sub && <p className="mt-1 font-ui text-xs text-subtle">{sub}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </As>
  );
}

export const linkCls =
  "inline-flex items-center gap-1 font-mono text-[0.72rem] tracking-[0.05em] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue";
