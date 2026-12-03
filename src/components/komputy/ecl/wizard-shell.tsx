"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Check, Pencil } from "lucide-react";
import { toast } from "sonner";
import { usePathname } from "next/navigation";
import { PageHeader } from "@/components/blocks/app-shell/page-header";
import { backFor } from "@/lib/nav";
import { nextLink } from "@/components/komputy/shared/next-link";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { date } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Banner } from "@/components/blocks/dashboard/banner";
import { useUpdateRun } from "@/lib/ecl/runs";
import { maxStep, setLocal, STEPS, useDraft, type Draft } from "@/lib/ecl/wizard";
import type { Tone } from "@/types/ui";

const LABELS = [
  "Setup",
  "PD data",
  "LGD data",
  "EAD data",
  "Review",
  "Compute",
  "Sign-off",
];
const PHASE: Record<Draft["phase"], [string, Tone]> = {
  draft: ["Draft", "neutral"],
  computing: ["Computing", "info"],
  "compute-failed": ["Failed", "negative"],
  computed: ["Ready to submit", "info"],
  submitted: ["Needs review", "warning"],
  returned: ["Returned", "warning"],
  "signed-off": ["Signed off", "positive"],
};
const Chip = ({ children }: { children: ReactNode }) => (
  <StatusBadge variant="neutral" icon={null} size="sm">
    {children}
  </StatusBadge>
);

function SavedAgo({ at }: { at: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  if (!at) return <span>Not saved yet</span>;
  const s = Math.max(1, Math.round((now - at) / 1000));
  return (
    <span>
      Draft saved{" "}
      {s < 60
        ? `${s} seconds`
        : s < 3600
          ? `${Math.round(s / 60)} min`
          : date(new Date(at).toISOString().slice(0, 10))}{" "}
      ago
    </span>
  );
}

/** Stepper: completed and reachable steps are links; current step is highlighted in brand. */
function Stepper({
  step,
  d,
  resetMarks,
}: {
  step: number;
  d: Draft;
  resetMarks: number[];
}) {
  const reach = maxStep(d);
  return (
    <ol
      className="flex w-full items-start overflow-x-auto pb-1"
      aria-label="Run steps"
    >
      {LABELS.map((label, i) => {
        const n = i + 1,
          on = n === step,
          reachable = n <= Math.max(reach, step) && !on;
        const file = i >= 1 && i <= 3 ? d.files[STEPS[i] as "pd"] : undefined;
        const done = n < step || file?.status === "accepted";
        const warned =
          file?.status === "accepted" && file.outcome === "warnings";
        const circle = (
          <span
            className={cn(
              "relative inline-flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs transition-colors",
              done && !on
                ? "bg-brand-600 text-white"
                : on
                  ? "bg-bg-inverted text-content-inverted ring-4 ring-brand-500/20"
                  : "border border-border-default bg-bg-default text-content-subtle",
            )}
          >
            {done && !on ? <Check className="size-3.5" /> : n}
            {warned && (
              <span
                role="img"
                aria-label="accepted with warnings"
                className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-bg-default bg-content-warning"
              />
            )}
          </span>
        );
        const inner = (
          <>
            {circle}
            <span
              className={cn(
                "whitespace-nowrap text-xs",
                on
                  ? "font-medium text-content-emphasis"
                  : "text-content-subtle",
              )}
            >
              {label}
            </span>
            {resetMarks.includes(n) && (
              <span className="text-[11px] text-content-warning">
                will reset
              </span>
            )}
          </>
        );
        return (
          <li
            key={label}
            className="flex min-w-24 flex-1 items-start last:flex-none"
          >
            {reachable ? (
              <Link
                href={`/ecl/runs/new/${STEPS[i]}${d.runId ? `?run=${d.runId}` : ""}`}
                className="flex flex-col items-center gap-2 rounded-md px-1 text-center hover:opacity-80"
              >
                {inner}
              </Link>
            ) : (
              <span
                aria-current={on ? "step" : undefined}
                className="flex flex-col items-center gap-2 px-1 text-center"
              >
                {inner}
              </span>
            )}
            {i < 6 && (
              <span
                aria-hidden
                className={cn(
                  "mt-3.5 h-px flex-1",
                  n < step ? "bg-brand-500" : "bg-border-default",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Wizard frame: header (inline-editable name, chips, Save and exit), stepper, body and sticky footer. */
export function WizardShell({
  step,
  children,
  footer,
  resetMarks = [],
}: {
  step: number;
  children: ReactNode;
  footer?: ReactNode;
  resetMarks?: number[];
}) {
  const d = useDraft();
  const router = useRouter();
  const rename = useUpdateRun(d.runId ?? "");
  const [editing, setEditing] = useState(false);
  const locked = d.phase === "submitted" || d.phase === "signed-off";
  const title =
    editing && !locked ? (
      <input
        autoFocus
        aria-label="Run name"
        defaultValue={d.name}
        maxLength={80}
        onBlur={(e) => {
          const name = e.target.value.trim() || d.name;
          setEditing(false);
          if (!d.runId) setLocal({ name });
          else if (name !== d.name) rename.mutate({ name }, { onError: (x) => toast.error(x.message) });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setEditing(false);
        }}
        className="rounded-md border border-brand-500 bg-bg-default px-2 text-xl font-semibold text-content-emphasis outline-none ring-4 ring-brand-500/15"
      />
    ) : (
      <span className="flex items-center gap-2">
        {d.name}
        {!locked && (
          <button
            type="button"
            aria-label="Rename run"
            onClick={() => setEditing(true)}
            className="text-content-subtle hover:text-content-emphasis"
          >
            <Pencil className="size-4" />
          </button>
        )}
      </span>
    );
  return (
    <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-6 px-4 pb-6 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <PageHeader
        {...backProps(usePathname())}
        breadcrumbs={[
          { name: "Expected Credit Loss", href: "/ecl" },
          { name: "Runs", href: "/ecl/runs" },
          { name: "New run" },
        ]}
        renderLink={nextLink}
        title={title}
        actions={
          <Button
            variant="secondary"
            size="sm"
            className="w-fit"
            text="Save and exit"
            onClick={() => {
              toast.success("Draft saved", {
                description: "Continue any time from Runs.",
              });
              router.push("/ecl/runs");
            }}
          />
        }
      />
      <div className="-mt-3 flex flex-wrap items-center gap-2">
        {d.sample && (
          <StatusBadge variant="new" icon={null} size="sm">
            Sample
          </StatusBadge>
        )}
        <Chip>{d.id}</Chip>
        <ToneBadge tone={PHASE[d.phase][1]}>{PHASE[d.phase][0]}</ToneBadge>
        <Chip>
          {d.reportingDate ? date(d.reportingDate) : "Reporting date from EAD"}
        </Chip>
        <Chip>{d.currency}</Chip>
        <Chip>Engine {d.engine}</Chip>
      </div>
      {d.warnings.map((w) => <Banner key={w} variant="warning" title={w} />)}
      <div className="rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 px-5 pb-3 pt-4">
        <Stepper step={step} d={d} resetMarks={resetMarks} />
      </div>
      {children}
      {footer && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-2xl bg-bg-default/80 ring-1 ring-navy-900/5 py-2 pl-5 pr-2 shadow-pop backdrop-blur">
          <span className="text-xs text-content-subtle" aria-live="polite">
            <SavedAgo at={d.savedAt} />
          </span>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            {footer}
          </span>
        </div>
      )}
    </div>
  );
}

/** Phones: uploads are desktop only; everything else is read only friendly. */
export const DesktopOnlyNote = () => (
  <p className="rounded-xl border border-border-subtle px-4 py-3 text-sm text-content-subtle md:hidden">
    Uploads and validation are available on desktop. You can follow progress and
    approve here.
  </p>
);


const backProps = (path: string) => { const b = backFor(path); return { backHref: b?.href, backLabel: b?.label }; };
