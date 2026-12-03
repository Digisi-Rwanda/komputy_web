"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useOnboarding, useUpdateOnboarding } from "@/lib/workspace/onboarding";
import { useQueryClient } from "@tanstack/react-query";
import { qk } from "@/lib/query/keys";

const STEPS = [
  { title: "Welcome to the tour", body: "You're in view only mode until you verify your email. Everything here uses SAMPLE data." },
  { title: "Runs live here", body: "Each run takes three workbooks, validates them and computes ECL by stage." },
  { title: "Results you can trace", body: "Open any run to see stage totals, exceptions and the seven reconciliation checks." },
  { title: "Lease Accounting", body: "Register leases, approve with maker and checker and close the month with journals." },
  { title: "Your team", body: "Admin, then Members: invite reviewers and analysts with per service roles." },
];

/** Guided tour card, bottom left beside the sidebar. Escape or "Skip tour" ends it. */
export function Tour() {
  const { tourStep } = useOnboarding();
  const { mutate: updateOnboarding } = useUpdateOnboarding();
  if (tourStep == null) return null;
  const s = STEPS[tourStep], last = tourStep === STEPS.length - 1;
  const end = () => updateOnboarding({ tourStep: null });
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="tour-title"
      onKeyDown={(e) => e.key === "Escape" && end()}
      className="fixed bottom-6 left-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] rounded-[24px] bg-bg-default p-5 shadow-pop ring-1 ring-navy-900/5 lg:left-[260px]"
    >
      <div className="flex items-start gap-3">
        <p className="flex-1 text-xs font-medium uppercase tracking-wide text-brand-600">Step {tourStep + 1} of {STEPS.length}</p>
        <button type="button" aria-label="Skip tour" onClick={end} className="rounded text-content-subtle hover:text-content-emphasis"><X className="size-4" /></button>
      </div>
      <h2 id="tour-title" className="mt-2 text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">{s.title}</h2>
      <p className="mt-1 text-sm text-content-subtle">{s.body}</p>
      <div className="mt-5 flex items-center gap-2">
        <span aria-hidden className="flex flex-1 gap-1">
          {STEPS.map((_, i) => <span key={i} className={cn("h-1.5 rounded-full transition-all", i === tourStep ? "w-5 bg-brand-600" : "w-1.5 bg-bg-emphasis")} />)}
        </span>
        <Button variant="outline" text="Back" disabled={tourStep === 0} onClick={() => updateOnboarding({ tourStep: tourStep - 1 })} className="h-8 w-auto" />
        <Button variant="brand" text={last ? "Finish" : "Next"} autoFocus onClick={() => (last ? end() : updateOnboarding({ tourStep: tourStep + 1 }))} className="h-8 w-auto" />
      </div>
      <button type="button" onClick={end} className="mt-3 text-xs text-content-subtle hover:text-content-emphasis">Skip tour</button>
    </div>
  );
}

/** View only banner for unverified users; starts the tour once. */
export function TourMode() {
  const s = useOnboarding();
  const { mutate: updateOnboarding } = useUpdateOnboarding();
  const loaded = useQueryClient().getQueryState(qk.onboarding)?.status === "success";
  const start = loaded && s.tourStep == null && !s.done.includes("tour-started");
  useEffect(() => {
    if (!start) return;
    updateOnboarding({ task: "tour-started", done: true });
    updateOnboarding({ tourStep: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once when the saved state says the tour never started
  }, [start]);
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">
      <Info aria-hidden className="size-4 shrink-0 text-brand-600" />
      <span className="flex-1">Verify your email to upload files. You can explore everything else.</span>
      <Link href="/verify-email-pending" className="font-medium text-brand-700 hover:underline">Resend email</Link>
    </div>
  );
}
