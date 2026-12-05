import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** "1 DATA, 2 REVIEW, 3 COMPUTE, 4 RESULTS". `current` is 0-based; earlier steps are done. `caption` sits under the current label ("PD · 1 OF 3"). */
export function MacroStepper({ steps, current, caption, className }: { steps: string[]; current: number; caption?: React.ReactNode; className?: string }) {
  return (
    <ol aria-label="Progress" className={cn("flex items-start", className)}>
      {steps.map((s, i) => {
        const done = i < current, now = i === current;
        return (
          <li key={s} aria-current={now ? "step" : undefined} className="flex flex-1 items-start last:flex-none">
            <span className={cn("grid size-7 shrink-0 place-items-center border font-mono text-xs tabular-nums", done ? "border-blue bg-blue text-white" : now ? "border-blue bg-white text-blue ring-2 ring-line-blue" : "border-line-2 bg-white text-subtle")}>
              {done ? <Check aria-label="done" strokeWidth={2.5} className="size-3.5" /> : i + 1}
            </span>
            <span className="ml-2.5 grid gap-0.5 pt-1">
              <span className={cn("font-mono text-[0.72rem] tracking-[0.06em] uppercase", done || now ? "text-ink" : "text-body")}>{s}</span>
              {now && caption && <span className="font-mono text-[0.62rem] tracking-[0.05em] whitespace-nowrap text-body uppercase">{caption}</span>}
            </span>
            {i < steps.length - 1 && <span aria-hidden className={cn("mx-4 mt-3.5 h-px flex-1", done ? "bg-blue" : "bg-line-2")} />}
          </li>
        );
      })}
    </ol>
  );
}

export type SubStep = { code: string; name?: string; state: "done" | "current" | "todo" | "error"; /** Number in the circle; defaults to the 1-based index. */ n?: number | string; href?: string };

/** File pills "PD Probability of Default, LGD …, EAD …"; connectors turn green once done; `error` shows a red "!". */
export function SubStepper({ items, vertical, className }: { items: SubStep[]; vertical?: boolean; className?: string }) {
  return (
    <ol aria-label="Datasets" className={cn("flex", vertical ? "flex-col" : "items-center", className)}>
      {items.map((s, i) => {
        const pill = cn(
          "flex h-9 items-center gap-2 border bg-white px-3 font-ui text-[0.8rem] whitespace-nowrap",
          s.state === "current" ? "border-blue text-ink ring-1 ring-blue" : s.state === "error" ? "border-s3/50 bg-s3-wash text-ink" : s.state === "done" ? "border-line-2 text-ink" : "border-line-2 text-body",
          s.href && "hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
        );
        const body = (
          <>
            <span className={cn("grid size-5 shrink-0 place-items-center border font-mono text-[0.62rem] tabular-nums", s.state === "done" ? "border-s1 bg-s1 text-white" : s.state === "error" ? "border-s3 bg-s3 text-white" : s.state === "current" ? "border-blue text-blue" : "border-line-2 text-body")}>
              {s.state === "done" ? <Check aria-label="done" strokeWidth={3} className="size-3" /> : s.state === "error" ? <span aria-label="needs fixing">!</span> : (s.n ?? i + 1)}
            </span>
            <b className={cn("font-mono text-[0.72rem] font-medium tracking-[0.04em] uppercase", s.state === "current" && !s.name && "text-blue")}>{s.code}</b>
            {s.name && <span className="hidden text-body xl:inline">{s.name}</span>}
          </>
        );
        return (
          <li key={s.code} aria-current={s.state === "current" ? "step" : undefined} className={cn("flex", vertical ? "flex-col" : "items-center", i < items.length - 1 && !vertical && "flex-1")}>
            {s.href ? <Link href={s.href} className={pill}>{body}</Link> : <span className={pill}>{body}</span>}
            {i < items.length - 1 && <span aria-hidden className={cn(vertical ? "ml-5 h-3 w-px" : "h-px min-w-4 flex-1", s.state === "done" ? "bg-s1" : "bg-line-2")} />}
          </li>
        );
      })}
    </ol>
  );
}

/** Dataset tile "PD" + title + mono tag + right action (e.g. TEMPLATE ↓ button). */
export function DatasetHeader({ code, title, tag, sub, action, className }: { code: string; title: React.ReactNode; tag?: string; sub?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <span className="grid size-10 shrink-0 place-items-center bg-blue font-mono text-sm text-white">{code}</span>
      <div className="min-w-0 flex-1 basis-48 font-ui">
        <p className="flex items-center gap-2.5 text-base font-medium text-ink">
          {title}
          {tag && <span className="border border-line-2 px-1.5 font-mono text-[0.6rem] tracking-[0.06em] text-body uppercase">{tag}</span>}
        </p>
        {sub && <p className="mt-0.5 text-[0.8rem] text-body">{sub}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}
