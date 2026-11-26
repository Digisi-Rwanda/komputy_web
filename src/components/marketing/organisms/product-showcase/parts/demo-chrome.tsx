import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const sidebar = ["Home", "ECL", "Leases", "Reports", "Activity"];

/** Shared app shell for the showcase demos: slim sidebar + page header, sized for the 580px visible area. */
export function DemoChrome({
  section,
  title,
  meta,
  children,
}: {
  section: string;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="absolute inset-0 flex text-left">
      <aside className="hidden w-48 shrink-0 flex-col gap-1 border-r border-neutral-200 bg-neutral-50 p-3 md:flex">
        <div className="mb-4 px-2 py-1">
          <KomputyLogo className="[&_span]:text-base" />
        </div>
        {sidebar.map((s) => (
          <span
            key={s}
            className={cn(
              "rounded-md px-2 py-1.5 text-sm text-neutral-600",
              s === section && "bg-white font-medium text-neutral-900 shadow-sm ring-1 ring-neutral-200",
            )}
          >
            {s}
          </span>
        ))}
      </aside>
      <div className="min-w-0 grow p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
          <h3 className="text-base font-semibold text-neutral-900 sm:text-lg">{title}</h3>
          {meta}
        </div>
        <div className="pt-4 sm:pt-5">{children}</div>
      </div>
    </div>
  );
}

/** Green tick that pops in when `done`, a spinner while `busy`, an empty ring otherwise. */
export function StepMark({ done, busy }: { done: boolean; busy?: boolean }) {
  return (
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
        done ? "border-green-500 bg-green-500 text-pure-white" : "border-neutral-300 bg-white",
        busy && !done && "animate-spin border-neutral-300 border-t-neutral-700",
      )}
    >
      {done && (
        <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 6.5 5 9l4.5-6" />
        </svg>
      )}
    </span>
  );
}
