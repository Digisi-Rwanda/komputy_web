"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, CheckSquare, Info, PieChart, ShieldCheck, TrendingUp, FileText, Send, RotateCw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Select } from "@/components/app/atoms/Field";
import { Avatar, Label } from "@/components/app/atoms/Misc";
import { Money } from "@/components/app/atoms/Numbers";
import { Banner, EmptyState } from "@/components/app/molecules/Cards";
import { toast } from "@/components/app/molecules/Toast";
import { Waterfall } from "@/components/app/charts";
import { useSession } from "@/lib/auth/session";
import { useStepUp } from "@/lib/auth/step-up";
import { dateTime, insightsOf, isCancelled, wizardHref, type RunV } from "@/lib/app/adapters/ecl";
import { useDecide, useRetryCompute, useReview, useReviewers, useRun } from "@/lib/hooks/ecl-runs";
import { useSummary } from "@/lib/hooks/ecl-results";
import { SampleRunBanner } from "@/components/app/screens/get-started/SampleBanner";
import { Cell, linkCls } from "@/components/app/screens/ecl/parts";
import { GRID, RunHeader, SQ, fmt, gate, pct, toastError, useUrlParams } from "./parts";
import { SegmentTable, ShareBars, StageSplit } from "./blocks";
import { CommentBox, ReturnModal, SignOffModal } from "./SignOff";

const ICON = { pie: PieChart, trend: TrendingUp, check: CheckSquare } as const;

/** P27 run summary + P28 review/sign-off. The review bar follows GET :id/review (`canSignOff` = segregation of duties). */
export function RunSummary({ id }: { id: string }) {
  const run = useRun(id);
  const g = gate([run]);
  if (g) return g;
  const r = run.data!;
  return <><SampleRunBanner runId={id} />{r.totalEcl == null ? <RunLite run={r} /> : <Detail r={r} />}</>;
}

function Detail({ r }: { r: RunV }) {
  const router = useRouter();
  const { user, data: session } = useSession();
  const id = r.id;
  const base = `/ecl/runs/${id}`;
  const summary = useSummary(id);
  const review = useReview(id);
  const decide = useDecide(id);
  const stepUp = useStepUp();
  const [sp, set] = useUrlParams();
  const otp = sp.get("signoff") === "1";
  const [ret, setRet] = useState(false);
  const rv = review.data;
  const state = r.status;
  const awaiting = state === "needs_review" || state === "complete";
  const isPreparer = user.id === r.author.id;
  const needReviewers = !!rv && ((awaiting && !rv.submitted) || state === "returned") && isPreparer;
  const reviewers = useReviewers(id, needReviewers);
  const [pick, setPick] = useState<string>("");
  const reviewerId = pick || r.reviewer?.id || reviewers.data?.find((x) => x.id !== user.id)?.id || "";
  const segments = summary.data?.segments ?? [];
  const total = { ecl: r.totalEcl!, outstanding: r.exposure ?? 0, loans: r.loans ?? 0, coverage: r.coverage ?? 0 };
  const insights = insightsOf(r, segments, null);
  const comments = rv?.comments ?? [];
  const openOtp = (o: boolean) => set({ signoff: o ? "1" : null });
  const act = (d: "submit" | "resubmit" | "return" | "comment", comment?: string, done?: string) =>
    decide.mutateAsync({ d, comment, reviewerId: d === "submit" || d === "resubmit" ? reviewerId || undefined : undefined }).then(() => done && toast(done)).catch((e) => { toastError(e); throw e; });
  const reviewerName = rv?.reviewer?.name ?? r.reviewer?.name ?? "a reviewer";
  const signedAt = dateTime(rv?.signedOffAt ?? r.signedOffAt);

  return (
    <div className="mx-auto max-w-[1400px] pb-28">
      <RunHeader
        run={r}
        status={state}
        active="summary"
        exceptions={r.exceptions}
        reconciliation={r.reconciliation}
        meta={`Engine ${r.engine} · reporting ${r.reportingDate} · ${r.currency} · ${(r.loans ?? 0).toLocaleString("en-US")} loans · by ${r.author.name} · updated ${r.updated}`}
      />

      {awaiting && rv?.submitted && rv.canSignOff && (
        <Banner tone="warning" className="mt-4" action={<a href="#review" className={cn(linkCls, "text-s2-ink")}>Jump to note <ArrowDown className="size-3.5" /></a>}>
          <b>{rv.preparer.name} asked for a review</b>{rv.submittedEvent ? ` · ${rv.history.find((h) => h.id === rv.submittedEvent!.id)?.sub}` : ""}{rv.submittedEvent?.comment ? `: “${rv.submittedEvent.comment}”` : ""}
        </Banner>
      )}
      {state === "signed_off" && <Banner tone="success" className="mt-4"><b>Signed off by {reviewerName}</b>{signedAt ? ` · ${signedAt}` : ""}. The run and its results are locked.</Banner>}
      {state === "returned" && <Banner tone="danger" className="mt-4"><b>Returned to {r.author.name}</b> with comments. The run is unlocked for edits.</Banner>}
      {r.warnings.map((w) => <Banner key={w} tone="warning" className="mt-4">{w}</Banner>)}

      <div className="mt-4 grid gap-3 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <div className={cn(GRID, "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4")}>
            <Cell as="div" className="p-4">
              <Label>Total ECL</Label>
              <p className="mt-1.5 font-display text-[clamp(1.35rem,2.2vw,1.9rem)] leading-tight tracking-[-0.03em] break-all text-ink"><Money value={total.ecl} currency={r.currency} /></p>
              <p className="mt-1 font-ui text-xs text-body tabular-nums">coverage {pct(total.coverage)} · exposure {r.currency} {fmt(total.outstanding / 1e6)}M</p>
              <p className="mt-1 font-ui text-xs text-body tabular-nums">{r.deltaPct == null ? "No prior run to compare" : `${r.deltaPct >= 0 ? "▲" : "▼"} ${fmt(Math.abs(r.deltaPct), 1)}% vs prior run`}</p>
              <p className="mt-2 border-t border-line pt-2 font-mono text-[0.64rem] tracking-[0.04em] text-ink uppercase tabular-nums">
                <Link href={`${base}/exceptions`} className="hover:text-blue hover:underline">{r.exceptions.toLocaleString("en-US")} exceptions logged</Link>
              </p>
            </Cell>
            {r.stages.map((s) => (
              <Cell key={s.stage} as="div" className="p-4">
                <p className="flex items-center gap-2 font-ui text-sm text-ink"><span aria-hidden className={cn("size-2.5", SQ[s.stage])} />Stage {s.stage} · {s.label}</p>
                <p className="mt-1.5 font-display text-[clamp(1.3rem,2vw,1.75rem)] leading-tight tracking-[-0.02em] break-all text-ink tabular-nums">{fmt(s.ecl)}</p>
                <p className="mt-1 font-mono text-[0.64rem] text-body uppercase tabular-nums">{pct(s.share, 1)} of exposure · coverage {pct(s.coverage)}</p>
                <p className="font-mono text-[0.64rem] text-subtle uppercase tabular-nums">{s.loans.toLocaleString("en-US")} loans</p>
              </Cell>
            ))}
          </div>

          <div className={cn(GRID, "mt-3 grid-cols-1 2xl:grid-cols-[1.4fr_1fr]")}>
            <Cell title="ECL by segment" right={<Link href={`${base}/results`} className={linkCls}>Open in results <ArrowRight className="size-3.5" /></Link>}>
              {summary.isPending ? <p className="font-ui text-sm text-body">Loading segments…</p> : <>
                <div className="max-sm:hidden"><SegmentTable rows={segments} total={total} base={`${base}/results`} caption="ECL by segment" /></div>
                <div className="sm:hidden"><ShareBars rows={segments.map((s) => ({ label: s.segment, value: s.ecl }))} total={total.ecl} /></div>
              </>}
            </Cell>
            <Cell title="Stage split" sub="Share of total ECL"><StageSplit stages={r.stages} total={total.ecl} currency={r.currency} /></Cell>
          </div>

          <div className={cn(GRID, "mt-3 grid-cols-1 2xl:grid-cols-[1.4fr_1fr]")}>
            <Cell title="ECL build-up" sub={`How the total is made · ${r.currency} M`}>
              {segments.length ? (
                <Waterfall title={`ECL build-up by segment, ${r.currency} M`} height={220} format={(v) => fmt(v)}
                  data={[...[...segments].sort((a, b) => b.ecl - a.ecl).slice(0, 8).map((s) => ({ label: s.segment.length > 12 ? `${s.segment.slice(0, 11)}…` : s.segment, value: s.ecl / 1e6 })),
                    ...(segments.length > 8 ? [{ label: "Other", value: segments.slice().sort((a, b) => b.ecl - a.ecl).slice(8).reduce((a, s) => a + s.ecl, 0) / 1e6 }] : []),
                    { label: "Total", value: total.ecl / 1e6, total: true }]} />
              ) : <p className="font-ui text-sm text-body">{summary.isPending ? "Loading…" : "No segment breakdown for this run."}</p>}
            </Cell>
            <Cell title="What this run says" className="border-line-blue bg-wash">
              <ol className="grid gap-3">
                {insights.map((it, i) => {
                  const Icon = ICON[it.icon];
                  return (
                    <li key={i} className="flex items-start gap-3 font-ui text-[0.82rem] text-ink">
                      <span className="w-3 pt-1 font-mono text-[0.72rem] text-body">{i + 1}</span>
                      <span aria-hidden className="grid size-7 shrink-0 place-items-center border border-line-blue bg-white text-blue"><Icon strokeWidth={1.5} className="size-4" /></span>
                      <span className="pt-1">{it.text}</span>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-auto flex flex-wrap gap-6 pt-4">
                <Link href={`${base}/exceptions`} className={linkCls}>Open exceptions <ArrowRight className="size-3.5" /></Link>
                <Link href={`${base}/audit?tab=reconciliation`} className={linkCls}>View reconciliation <ArrowRight className="size-3.5" /></Link>
              </div>
            </Cell>
          </div>
        </div>

        <aside id="review" aria-label="Review" className="relative h-fit scroll-mt-20 border border-line bg-white p-5 xl:sticky xl:top-4">
          <Label as="h2">Review</Label>
          <h3 className="mt-4 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">History</h3>
          <ol className="mt-2 grid">
            {(rv?.history ?? []).map((h, i, all) => (
              <li key={h.id} className="relative flex gap-3 pb-4 last:pb-0">
                {i < all.length - 1 && <span aria-hidden className="absolute top-3 bottom-0 left-[5px] w-px bg-line-2" />}
                <span aria-hidden className={cn("relative mt-1 size-[11px] shrink-0", i === all.length - 1 ? "bg-blue" : "bg-ink/70")} />
                <div className="min-w-0 font-ui text-sm">
                  <p className={i === all.length - 1 ? "text-blue" : "text-ink"}>{h.title}</p>
                  <p className="text-xs text-subtle tabular-nums">{h.sub}</p>
                  {h.note && <p className="mt-1.5 bg-fill px-2.5 py-1.5 text-xs break-words text-ink">{h.note}</p>}
                </div>
              </li>
            ))}
            {awaiting && !rv?.submitted && <li className="flex gap-3 font-ui text-sm"><span aria-hidden className="mt-1 size-[11px] shrink-0 border border-line-2 bg-white" /><span className="text-body">Computed · not yet submitted for review</span></li>}
            {awaiting && rv?.submitted && <li className="flex gap-3 font-ui text-sm"><span aria-hidden className="mt-1 size-[11px] shrink-0 border border-line-2 bg-white" /><span className="text-body">Waiting for {reviewerName}&apos;s sign off</span></li>}
            {review.isPending && <li className="font-ui text-sm text-body">Loading…</li>}
          </ol>
          <h3 className="mt-5 border-t border-line pt-4 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Comments · {comments.length}</h3>
          <ul className="mt-2 grid max-h-[28rem] gap-2 overflow-y-auto">
            {comments.map((c) => (
              <li key={c.id} className="flex gap-2.5 border border-line p-3 font-ui text-sm">
                <Avatar name={c.by.name} size={28} tone="blue" />
                <div className="min-w-0">
                  <p className="text-ink"><b className="font-medium">{c.by.name}</b> <span className="font-mono text-[0.7rem] text-subtle">{c.at}{c.action ? ` · ${c.action}` : ""}</span></p>
                  <p className="mt-0.5 break-words whitespace-pre-line text-body">{c.text}</p>
                </div>
              </li>
            ))}
            {!comments.length && !review.isPending && <li className="font-ui text-sm text-body">No comments yet.</li>}
          </ul>
          {state !== "archived" && <CommentBox busy={decide.isPending && decide.variables?.d === "comment"} onAdd={(text) => act("comment", text)} />}
        </aside>
      </div>

      {/* Review bar: sticky at the foot on every width (P27/P28 desktop, P44 mobile). */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-line-2 bg-white/95 px-4 py-3 backdrop-blur-[2px] lg:mx-0 lg:border-x">
        {!rv ? (
          <p className="font-ui text-sm text-body">{review.isError ? "The review status didn't load." : "Loading review…"}</p>
        ) : awaiting || state === "returned" ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Info aria-hidden strokeWidth={1.5} className="size-5 text-blue max-sm:hidden" />
            <div className="min-w-0 flex-1 font-ui">
              <p className="text-sm font-medium text-ink">
                {state === "returned" ? (isPreparer ? "Returned to you. Fix and resubmit." : `Returned to ${r.author.name}`)
                  : !rv.submitted ? (isPreparer ? "Computed. Submit it for review." : `Computed by ${r.author.name}, not yet submitted`)
                  : rv.canSignOff ? `Submitted by ${rv.preparer.name} for your sign off` : `Waiting for ${reviewerName} to sign off`}
              </p>
              <p className="text-xs text-body max-sm:hidden">Signing off locks the run and its results. Your name and time are recorded in the audit trail.</p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              {needReviewers && (
                <>
                  <Select aria-label="Reviewer" value={reviewerId} onChange={(e) => setPick(e.target.value)} className="h-9 w-auto max-w-48 text-[0.8rem]" disabled={!reviewers.data?.length}>
                    {!reviewers.data?.length && <option value="">{reviewers.isPending ? "Loading reviewers…" : "No reviewers available"}</option>}
                    {reviewers.data?.filter((x) => x.id !== user.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </Select>
                  <Button variant={rv.canSignOff ? "secondary" : "primary"} loading={decide.isPending && (decide.variables?.d === "submit" || decide.variables?.d === "resubmit")}
                    disabledReason={reviewerId ? undefined : "Pick a reviewer who can sign off ECL runs"}
                    onClick={() => act(state === "returned" ? "resubmit" : "submit", undefined, `${r.ref} sent to ${reviewers.data?.find((x) => x.id === reviewerId)?.name ?? "the reviewer"}`).catch(() => undefined)}>
                    {state === "returned" ? "Resubmit" : "Submit for review"} <Send strokeWidth={1.5} className="size-3.5" />
                  </Button>
                </>
              )}
              {awaiting && (rv.canSignOff ? (
                <>
                  <Button onClick={() => setRet(true)} className="justify-center">Return<span className="max-sm:hidden"> with comments</span></Button>
                  <Button variant="primary" onClick={() => openOtp(true)} className="justify-center">Review &amp; sign off <ShieldCheck strokeWidth={1.5} className="size-3.5" /></Button>
                </>
              ) : (
                <Button variant="primary" disabledReason={isPreparer ? "You prepared this run. Segregation of duties prevents you signing it off." : "Only ECL reviewers can sign off runs."} className="justify-center">Sign off</Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="flex-1 font-ui text-sm text-ink">{state === "signed_off" ? "Signed off. Board pack and journals are now available." : state === "archived" ? "Archived. Kept for the record; a later run replaced it." : `Status: ${state.replace(/_/g, " ")}.`}</p>
            {state === "signed_off" ? <Button variant="primary" href={`/ecl/reports?run=${id}`}>Go to reports <ArrowRight strokeWidth={1.5} className="size-3.5" /></Button> : <Button href="/ecl/runs">Back to runs</Button>}
          </div>
        )}
      </div>

      <SignOffModal open={otp && !!rv?.canSignOff && awaiting} onOpenChange={openOtp} runRef={r.ref} signer={user.name} mfa={!!session?.user.mfa} comments={comments}
        onComment={(text) => act("comment", text)}
        onReturn={() => (openOtp(false), setRet(true))}
        onSign={(token) => decide.mutateAsync({ d: "sign-off", stepUp: token }).then(() => (openOtp(false), toast(`${r.ref} signed off`), router.refresh()))} />
      <ReturnModal open={ret} onOpenChange={setRet} busy={decide.isPending && decide.variables?.d === "return"}
        onReturn={(note) => (setRet(false), stepUp((t) => decide.mutateAsync({ d: "return", comment: note, stepUp: t }).then(() => toast(`${r.ref} returned to ${r.author.name}`)).catch(toastError), "Returning a run needs a fresh check. Enter your password or authenticator code."))} />
    </div>
  );
}

/** Not computed yet (draft, validating, computing) or failed: header + what to do next. */
function RunLite({ run }: { run: RunV }) {
  const retry = useRetryCompute();
  const failed = run.status === "failed";
  const busy = run.status === "computing" || run.status === "validating" || run.status === "queued";
  return (
    <div className="mx-auto max-w-[1400px]">
      <RunHeader run={run} status={run.status} active="summary" meta={`Engine ${run.engine} · reporting ${run.reportingDate || "not set"} · ${run.currency} · by ${run.author.name} · updated ${run.updated}`} tabs={false} />
      {failed && run.failure && (
        <Banner tone="danger" className="mt-4">
          <p>{!isCancelled(run.failure) && !/failed/i.test(run.failure.message) && <b>{run.failure.stage ? `${run.failure.stage.toUpperCase()} step failed: ` : "Run failed: "}</b>}{run.failure.message}</p>
          <p className="mt-0.5 font-mono text-[0.66rem] tracking-[0.04em] text-body">
            {[run.failure.at && dateTime(run.failure.at), run.failure.affectedLoans != null && `${run.failure.affectedLoans.toLocaleString("en-US")} loans affected`, !isCancelled(run.failure) && run.failure.ref && `Ref ${run.failure.ref}`].filter(Boolean).join(" · ")}
          </p>
        </Banner>
      )}
      <EmptyState icon={FileText} title={failed ? (isCancelled(run.failure) ? "Compute was cancelled" : "This run failed before results") : busy ? "Computing…" : "Not computed yet"} className="mt-6 border border-line bg-white"
        actions={busy ? undefined : <>
          <Button variant="primary" href={wizardHref({ ...run, failure: run.failure })}>{failed ? "Edit inputs" : "Continue run"}</Button>
          {failed && <Button loading={retry.isPending} onClick={() => retry.mutate(run.id, { onSuccess: () => toast(`${run.ref} queued for compute`), onError: toastError })}>Retry <RotateCw strokeWidth={1.5} className="size-3.5" /></Button>}
        </>}>
        {failed ? (isCancelled(run.failure) ? "Nothing was saved. Retry when you're ready." : "Fix the rows named above and retry. Nothing was saved.") : busy ? "Results appear here when the engine finishes. This page updates on its own." : `${run.step ?? "Inputs"} in progress. Results appear here once the run computes.`}
      </EmptyState>
    </div>
  );
}
