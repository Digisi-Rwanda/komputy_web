"use client";
import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Floating, PlusMarks } from "@/components/app/atoms/Frame";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import {
  MacroStepper,
  SubStepper,
  type SubStep,
} from "@/components/app/molecules/Steppers";
import { fmtDate } from "@/components/app/atoms/Field";
import { Skeleton } from "@/components/app/atoms/Misc";
import { EmptyState } from "@/components/app/molecules/Cards";
import { AlertCircle, FilePlus2 } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { useSession } from "@/lib/auth/session";
import { useRunId, useWizardRun, withRun } from "@/lib/hooks/ecl-wizard";

/* ---------- Server draft (?run=<id>) ---------- */

/** The wizard's run: id from the URL, detail from the API (polling + SSE keep it fresh). */
export function useWizard() {
  const id = useRunId();
  const q = useWizardRun(id);
  return { id, q, run: q.data?.run, dto: q.data?.dto };
}

/** Data steps need a draft: no ?run= → back to details; loading → skeleton; 404/403 → a way out. */
export function WizardGate({ children }: { children: React.ReactNode }) {
  const { id, q } = useWizard();
  if (!id)
    return (
      <EmptyState icon={FilePlus2} title="Start with the run details" actions={<Button variant="primary" href="/ecl/runs/new">Run details</Button>}>
        Name the run first. Its files and checks are saved to it as you go.
      </EmptyState>
    );
  if (q.isPending)
    return (
      <div className="grid gap-6" aria-busy="true" aria-label="Loading run">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="mx-auto h-8 w-full max-w-4xl" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  if (q.error)
    return (
      <EmptyState
        icon={AlertCircle}
        title={q.error instanceof ApiError && q.error.isNotFound ? "This draft no longer exists" : q.error instanceof ApiError && q.error.isForbidden ? "You can't open this run" : "This run didn't load"}
        actions={<><Button variant="primary" onClick={() => q.refetch()}>Try again</Button><Button href="/ecl/runs">Back to runs</Button></>}
      >
        {q.error.message}
      </EmptyState>
    );
  return <>{children}</>;
}

function useSecondsSince(t: number) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => (clearInterval(id), clearTimeout(first));
  }, []);
  return now && t ? Math.max(0, Math.round((now - t) / 1000)) : 0;
}

/* ---------- Header ---------- */

type Sub = "details" | "pd" | "lgd" | "ead";
const NAMES: Record<Sub, [string, string?]> = {
  details: ["Details"],
  pd: ["PD", "Probability of Default"],
  lgd: ["LGD", "Loss Given Default"],
  ead: ["EAD", "Exposure at Default"],
};
const HREF: Record<Sub, string> = {
  details: "/ecl/runs/new",
  pd: "/ecl/runs/new/pd",
  lgd: "/ecl/runs/new/lgd",
  ead: "/ecl/runs/new/ead",
};

export function WizardHeader({
  at,
  caption,
  pdError,
  needsFixing,
  status,
}: {
  /** "review" / "compute" are macro steps 2 and 3: no dataset pills. */
  at: Sub | "review" | "compute";
  caption: string;
  pdError?: boolean;
  needsFixing?: boolean;
  /** Replaces the autosave tag (compute shows COMPUTING / FAILED). */
  status?: React.ReactNode;
}) {
  const { id, run } = useWizard();
  const { workspace } = useSession();
  const secs = useSecondsSince(run?.updatedAt ?? 0);
  const order: Sub[] = ["details", "pd", "lgd", "ead"];
  const macro = at === "review" ? 1 : at === "compute" ? 2 : 0;
  const idx = macro ? order.length : order.indexOf(at as Sub);
  const items: SubStep[] = order.map((k, i) => ({
    code: NAMES[k][0],
    name: at === "details" ? undefined : NAMES[k][1],
    n: i,
    state:
      k === "pd" && pdError
        ? "error"
        : i < idx
          ? "done"
          : i === idx
            ? "current"
            : "todo",
    href: i < idx || (id && i === 0) ? withRun(HREF[k], id) : undefined,
  }));
  const sub =
    at === "details" && !run
      ? workspace.name
      : `${run?.ref ? `${run.ref} · ` : ""}${run?.name || "Untitled run"} · reporting ${fmtDate(run?.date ?? "") || "date from the EAD file"}`;
  const tag =
    "inline-flex h-8 items-center gap-2 border border-line-2 bg-white px-3 font-mono text-[0.68rem] tracking-[0.06em] text-ink uppercase tabular-nums";
  return (
    <header className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-start gap-4">
        <Button
          variant="icon"
          href="/ecl/runs"
          aria-label="Back to runs"
          className="size-10"
        >
          <ArrowLeft strokeWidth={1.5} className="size-[18px]" />
        </Button>
        <div className="min-w-0 flex-1 basis-48">
          <h1 className="font-display text-[1.75rem] leading-tight tracking-[-0.03em] text-ink">
            New run
          </h1>
          <p className="mt-0.5 font-ui text-sm text-body">{sub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {needsFixing && <StatusChip status="needs_fixing" className="h-8" />}
          <span className={tag}>
            <span aria-hidden className="size-2 bg-blue" />
            Engine <span className="normal-case">{run?.engine ?? "default"}</span>
          </span>
          {status ?? (run ? (
            <span className={tag} aria-live="off">
              <span aria-hidden className="size-2 bg-s1" />
              Draft · saved{" "}
              {secs < 60 ? `${secs}s` : secs < 3600 ? `${Math.floor(secs / 60)}m` : `${Math.floor(secs / 3600)}h`} ago
            </span>
          ) : (
            <span className={tag}>
              <span aria-hidden className="size-2 bg-line-2" />
              Not saved yet
            </span>
          ))}
        </div>
      </div>
      {/* Steppers keep their width and scroll sideways on phones instead of squashing labels. */}
      <div className="mx-auto grid w-full max-w-4xl grid-cols-[minmax(0,1fr)] gap-5 overflow-x-auto pb-1">
        <MacroStepper
          steps={["Data", "Review", "Compute", "Results"]}
          current={macro}
          caption={caption}
          className="min-w-[34rem]"
        />
        {!macro && (
          <SubStepper
            items={items}
            className={at === "details" ? "mx-auto max-w-lg min-w-[22rem]" : "min-w-[34rem]"}
          />
        )}
      </div>
    </header>
  );
}

/* ---------- Section frame + footer ---------- */

/** Bordered white sheet section with + marks at its corners. */
export function Section({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      {...rest}
      className={cn("relative border border-line bg-white", className)}
    >
      <PlusMarks />
      {children}
    </section>
  );
}

/** Sticky footer: CANCEL · ← BACK · "NOTHING IS COMPUTED UNTIL STEP 3" · CONTINUE. `blocked` disables Continue and shows why, visibly. */
export function WizardFooter({
  back,
  next,
  nextLabel,
  blocked,
  onNext,
  pending,
  note = "Nothing is computed until step 3",
}: {
  /** Shows the button spinner while the step's write is in flight. */
  pending?: boolean;
  /** Replaces the mono note left of Continue (review shows the quota). */
  note?: React.ReactNode;
  back?: [string, string];
  next?: string;
  nextLabel: string;
  blocked?: string | false;
  onNext?: () => void;
}) {
  const id = useId();
  const run = useRunId();
  const link =
    "font-mono text-[0.75rem] tracking-[0.05em] text-blue uppercase hover:text-blue-hover focus-visible:outline-2 focus-visible:outline-blue";
  return (
    <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 border-t border-line bg-white px-4 py-3 lg:-mx-6 lg:-mb-6 lg:px-6">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <Link
          href="/ecl/runs"
          className={cn(link, "underline underline-offset-4")}
        >
          Cancel
        </Link>
        {back && (
          <Link
            href={withRun(back[0], run)}
            className={cn(link, "inline-flex items-center gap-2")}
          >
            <ArrowLeft strokeWidth={1.5} className="size-4" />
            Back to {back[1]}
          </Link>
        )}
        <span className="ml-auto hidden max-w-72 font-mono text-[0.66rem] leading-snug tracking-[0.05em] text-body uppercase md:block">
          {note}
        </span>
        <div className="relative">
          {blocked && (
            <div
              id={id}
              role="status"
              className="absolute right-0 bottom-full mb-3 w-max max-w-[28rem] motion-safe:animate-fade-in"
            >
              <Floating className="px-3 py-2 font-mono text-[0.66rem] leading-snug tracking-[0.04em] text-ink uppercase">
                {blocked}
              </Floating>
            </div>
          )}
          <Button
            variant="primary"
            href={blocked || !next ? undefined : withRun(next, run)}
            disabled={!!blocked || pending}
            loading={pending}
            aria-describedby={blocked ? id : undefined}
            onClick={onNext}
            className="h-10 px-5"
          >
            {nextLabel} <ArrowRight strokeWidth={1.5} className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
