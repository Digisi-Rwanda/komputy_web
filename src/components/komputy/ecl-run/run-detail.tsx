"use client";

import { Banner } from "@/components/blocks/dashboard/banner";
import { AuditTab } from "@/components/komputy/ecl-run/audit-tab";
import { ExceptionsTab } from "@/components/komputy/ecl-run/exceptions-tab";
import { LoanTable } from "@/components/komputy/ecl-run/loan-table";
import { RunHeader } from "@/components/komputy/ecl-run/run-header";
import { RunLive } from "@/components/komputy/ecl-run/run-live";
import { SignOffBar } from "@/components/komputy/ecl-run/sign-off-bar";
import {
  InputsTab,
  MethodologyTab,
  OutputsTab,
  ReconciliationTab,
} from "@/components/komputy/ecl-run/static-tabs";
import { SummaryTab } from "@/components/komputy/ecl-run/summary-tab";
import { QueryState } from "@/components/komputy/ecl-run/ui";
import { ApiError } from "@/lib/api/client";
import { useAudit, useExceptions, useSummary } from "@/lib/ecl/results";
import { useEclAccess, useReview, useRun } from "@/lib/ecl/runs";
import type { RunDetail as Detail } from "@/lib/ecl/types";
import { useSession } from "@/lib/auth/session";
import { entitlement, isComputed } from "@/lib/entitlements";

/** Run detail (R1-R8) from GET /ecl/runs/:id; each tab reads its own endpoint. */
export function RunDetail({ runId, tab }: { runId: string; tab: string }) {
  const q = useRun(runId);
  if (q.error)
    return (
      <div className="mx-auto w-full max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
        <Banner
          variant="error"
          title={
            q.error instanceof ApiError && q.error.isNotFound
              ? "This run doesn't exist or was deleted."
              : q.error.message
          }
        />
      </div>
    );
  if (q.isPending)
    return (
      <div className="mx-auto w-full max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
        <QueryState q={q} height="h-[480px]" />
      </div>
    );
  return <RunBody run={q.data} tab={tab} />;
}

function RunBody({ run, tab }: { run: Detail; tab: string }) {
  const { workspace } = useSession();
  const { userId, admin, canReview, canPrepare } = useEclAccess();
  const computed = isComputed(run);
  return (
    <RunHeader
      run={run}
      tab={tab}
      canDelete={admin && !run.locked}
      canRerun={canPrepare}
    >
      <RunLive run={run} />
      {tab === "summary" && (
        <Summary
          run={run}
          signOff={
            (run.status === "needs-review" || run.status === "returned") && (
              <SignOffBar
                run={run}
                self={run.createdById === userId}
                canReview={canReview}
                canPrepare={canPrepare}
              />
            )
          }
        />
      )}
      {tab === "results" &&
        (computed ? (
          <LoanTable runId={run.id} total={run.loans} currency={run.currency} />
        ) : (
          <SummaryTab run={run} segments={[]} exceptionsByCategory={{}} />
        ))}
      {tab === "exceptions" && (
        <ExceptionsTab runId={run.id} currency={run.currency} />
      )}
      {tab === "reconciliation" && <ReconciliationTab run={run} />}
      {tab === "inputs" && <InputsTab run={run} files={run.inputs} />}
      {tab === "methodology" && <MethodologyTab run={run} />}
      {tab === "outputs" && (
        <OutputsTab
          run={run}
          trial={entitlement(workspace, "ecl").state === "trial"}
        />
      )}
      {tab === "audit" && <Audit runId={run.id} />}
    </RunHeader>
  );
}

function Summary({ run, signOff }: { run: Detail; signOff: React.ReactNode }) {
  const computed = isComputed(run);
  const s = useSummary(run.id, computed);
  const exc = useExceptions(run.id, {});
  if (computed && (s.isPending || s.error)) return <QueryState q={s} />;
  return (
    <SummaryTab
      run={run}
      segments={s.data?.segments ?? []}
      exceptionsByCategory={exc.data?.pages[0]?.counts ?? {}}
      signOff={signOff}
    />
  );
}

function Audit({ runId }: { runId: string }) {
  const q = useAudit(runId);
  const events = useReview(runId).data?.events ?? [];
  return (
    <div className="flex flex-col gap-6">
      {events.length > 0 && (
        <section aria-labelledby="review-history" className="flex flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
          <h2 id="review-history" className="text-sm font-medium text-content-emphasis">Review history</h2>
          <ol className="flex flex-col gap-3">
            {events.map((e) => (
              <li key={e.id} className="flex items-start gap-3 text-sm">
                <span aria-hidden className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-bg-subtle text-[10px] font-medium text-content-default">{e.initials}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-content-emphasis">{e.by}</span> <span className="text-content-default">{e.action.replaceAll("_", " ")}</span>
                  <time dateTime={e.at} className="ml-2 font-mono text-xs text-content-subtle">{e.at.slice(0, 16).replace("T", " ")}</time>
                  {e.comment && <p className="mt-1 text-content-subtle">“{e.comment}”</p>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {q.data ? <AuditTab events={q.data} runId={runId} /> : <QueryState q={q} />}
    </div>
  );
}
