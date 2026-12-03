import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Titled page section (dub style: small semibold heading, optional right action). */
export function Section({ title, action, className, children }: { title: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-content-emphasis text-base font-display font-medium tracking-[-0.01em]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Bordered white card list wrapper. */
export const card = "border-border-subtle bg-bg-default rounded-xl border";
