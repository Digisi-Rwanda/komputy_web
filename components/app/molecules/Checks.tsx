"use client";
import { useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { StatusChip } from "../atoms/StatusChip";
import { Checkbox } from "../atoms/Field";

export type Check = { code: string; title: string; body?: React.ReactNode; status: "pass" | "review" | "block" };

export function CheckRow({ code, title, body, status, action, className }: Check & { action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-[5.5rem_1fr_auto] items-start gap-x-4 border-b border-line py-2.5 font-ui last:border-b-0", className)}>
      <StatusChip status={status} className="justify-self-start" />
      <div className="min-w-0">
        <p className="text-sm text-ink"><span className="mr-2 font-mono text-[0.72rem] text-body">{code}</span><b className="font-medium">{title}</b></p>
        {body && <p className="mt-0.5 max-w-3xl text-[0.8rem] leading-relaxed text-body">{body}</p>}
      </div>
      {action ?? <span />}
    </div>
  );
}

/** Collapsible group; non-passing checks first, passing ones folded into "N more passed". */
export function CheckGroup({ title, checks, defaultOpen = true, className }: { title: React.ReactNode; checks: Check[]; defaultOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  const [showPassed, setShowPassed] = useState(false);
  const issues = checks.filter((c) => c.status !== "pass");
  const passed = checks.filter((c) => c.status === "pass");
  const review = issues.filter((c) => c.status === "review").length;
  const shown = showPassed || !issues.length ? [...issues, ...passed] : issues;
  return (
    <section className={cn("border border-line bg-white", className)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-4 py-3 text-left font-ui text-sm text-ink hover:bg-fill focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue">
        <span className="flex-1">
          <span className="font-medium">{title}</span>
          <span className="ml-2 text-subtle tabular-nums">{passed.length} passed{review ? <> · <span className="text-s2-ink">{review} to review</span></> : null}{issues.length - review ? <> · <span className="text-bad">{issues.length - review} blocking</span></> : null}</span>
        </span>
        <ChevronDown aria-hidden strokeWidth={1.5} className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {open && (
        <div className="border-t border-line px-4">
          {shown.map((c) => <CheckRow key={c.code} {...c} />)}
          {issues.length > 0 && passed.length > 0 && (
            <button type="button" onClick={() => setShowPassed(!showPassed)} className="w-full border-t border-line py-2.5 text-left font-mono text-[0.68rem] tracking-[0.05em] text-blue uppercase hover:underline">
              {showPassed ? "Hide passed" : `${passed.length} more passed`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/** Blue-wash "I have reviewed…" acceptance box. `children` = the explanation (shown with an info icon); `footnote` appears once ticked. */
export function AcceptBox({ checked, onChange, label, children, footnote, className }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode; children?: React.ReactNode; footnote?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-3 border border-line-blue bg-wash p-4 font-ui text-sm text-body", className)}>
      {children && <Info aria-hidden strokeWidth={1.5} className="mt-0.5 size-[18px] shrink-0 text-blue" />}
      <div className="grid gap-2.5">
        {children && <div className="text-ink">{children}</div>}
        <Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} label={<span className="text-ink">{label}</span>} />
        {checked && footnote && <p role="status" className="font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase motion-safe:animate-fade-in">{footnote}</p>}
      </div>
    </div>
  );
}
