"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { ConfirmModal } from "@/components/blocks/modals/confirm-modal";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { date, moneyFromDecimal as money, month } from "@/lib/format";
import { currentPeriod, useClose, useCloseAction, usePeriods, useResolvePayment } from "@/lib/leases/close";
import { usePostBatch } from "@/lib/leases/journals";
import { usePortfolio } from "@/lib/leases/reports";
import { memberNameOf, useLeasesSetup } from "@/lib/leases/setup";
import { Card, DataGrid, Field, KeyValue, QueryState } from "./lease-ui";

export const STEPS: {
  id: string;
  title: string;
  short: string;
  who: string;
}[] = [
  {
    id: "cutoff",
    title: "Cutoff: all leases for the month approved",
    short: "Cutoff",
    who: "Preparer",
  },
  {
    id: "rates",
    title: "Rates and setup current",
    short: "Rates",
    who: "Preparer",
  },
  {
    id: "events",
    title: "Events in the period recorded",
    short: "Events",
    who: "Preparer",
  },
  {
    id: "generate",
    title: "Generate journals",
    short: "Generate",
    who: "Preparer",
  },
  {
    id: "matching",
    title: "Match actual payments",
    short: "Matching",
    who: "Preparer",
  },
  {
    id: "reconcile",
    title: "Reconcile to the general ledger",
    short: "Reconcile",
    who: "Preparer",
  },
  {
    id: "approve",
    title: "Approve the journal batch",
    short: "Approve",
    who: "Reviewer (not the preparer)",
  },
  {
    id: "post",
    title: "Post to the ERP",
    short: "Post",
    who: "Reviewer / poster",
  },
];
const monthLabel = (k: string) =>
  new Date(`${k}-01T00:00:00`).toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
  });
const diffOf = (a: string, b: string | null) => (Math.round(Number(a) * 100) - Math.round(Number(b ?? 0) * 100)) / 100;

/** LC-02/03 month end close: guided steps with owners, then lock (reopen is audited). */
export function MonthEndClose() {
  const periodsQ = usePeriods();
  const period = currentPeriod(periodsQ.data) ?? "";
  const closeQ = useClose(period || undefined);
  if (!period) return <QueryState q={periodsQ}><p className="rounded-xl border border-border-subtle p-6 text-sm text-content-subtle">Open the first period in setup to start a close.</p></QueryState>;
  return <QueryState q={closeQ}>{closeQ.data && <CloseBody period={period} />}</QueryState>;
}

function CloseBody({ period }: { period: string }) {
  const periods = usePeriods().data ?? [];
  const initial = useClose(period).data!;
  const steps = initial.steps, payments = initial.payments, started = initial.started;
  const memberName = memberNameOf(useLeasesSetup().data);
  const S = usePortfolio(period).data?.overview;
  const act = useCloseAction(period), postBatch = usePostBatch(), resolve = useResolvePayment(period);
  const busy = act.isPending || postBatch.isPending;
  const run = (path: string, body: unknown, ok: string, after?: () => void) =>
    act.mutate({ path, body }, { onSuccess: () => { toast.success(ok); after?.(); }, onError: (e) => toast.error(e.message) });
  const [note, setNote] = useState(""),
    [warn, setWarn] = useState(false),
    [erp, setErp] = useState(""),
    [reason, setReason] = useState("");
  const [lockOpen, setLockOpen] = useState(false),
    [reopenOpen, setReopenOpen] = useState(false);
  const locked = periods.find((p) => p.key === period)?.status === "locked";
  const stepOf = (id: string) =>
    steps.find((s) => s.id === id)?.status ?? "locked";
  const current = STEPS.find(
    (s) => !["done", "warning"].includes(stepOf(s.id)),
  )?.id;
  const complete = (id: string) => {
    const w = initial.issues[id]?.warnings ?? [];
    if (w.length && !warn) {
      setWarn(true);
      return void toast.warning(`${w[0]} Give a reason to accept the warning.`);
    }
    run(`steps/${id}/complete`, { note: note.trim(), acceptWarning: warn }, `${STEPS.find((s) => s.id === id)!.title} · done`, () => {
      setNote("");
      setWarn(false);
    });
  };
  const uploadPayments = async (f?: File) => f && run("payments", { csv: await f.text() }, "Payments file matched");

  if (!started)
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-display font-medium tracking-[-0.01em] text-content-emphasis">
          {monthLabel(period)} close
        </h2>
        <Banner
          variant="info"
          title={`No close is running for ${monthLabel(period)}.`}
          description="Starting it runs the cutoff checks."
          action={
            <Button
              className="w-auto"
              size="sm"
              text="Start the close"
              loading={busy}
              onClick={() => run("start", {}, `${monthLabel(period)} close started`)}
            />
          }
        />
      </div>
    );

  const body = (id: string) => {
    if (id === "matching")
      return (
        <div className="flex flex-col gap-3">
          <DataGrid
            caption="Scheduled versus actual payments"
            head={[
              "Lease",
              "Date",
              "Expected",
              "Actual",
              "Difference",
              "Match",
            ]}
            right={[2, 3, 4]}
            rows={payments.map((p) => {
              const diff = diffOf(p.amount, p.expected);
              return [
                <span key="l">
                  <span className="font-mono text-xs">{p.leaseCode ?? "Unmatched"}</span>{" "}
                  <span className="text-content-subtle">{p.vendor}</span>
                </span>,
                date(p.date),
                money(p.expected),
                money(p.amount),
                <span
                  key="d"
                  className={cn(diff < 0 && "text-content-warning")}
                >
                  {diff ? money(diff.toFixed(2)) : "0.00"}
                </span>,
                p.match === "matched" || p.resolution ? (
                  <ToneBadge key="m" tone="positive">{p.resolution ?? p.match}</ToneBadge>
                ) : (
                  <button
                    key="m"
                    type="button"
                    title="Accept this difference"
                    onClick={() => resolve.mutate({ pid: p.id, resolution: "accepted" }, { onError: (e) => toast.error(e.message) })}
                  >
                    <ToneBadge tone="warning">{p.match}</ToneBadge>
                  </button>
                ),
              ];
            })}
          />
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border-subtle px-3 text-sm text-content-default hover:bg-bg-muted">
              Upload payments CSV
              <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => uploadPayments(e.target.files?.[0])} />
            </label>
            <Button
              className="w-auto"
              size="sm"
              variant="secondary"
              text="Confirm scheduled payments"
              loading={busy}
              onClick={() => run("payments/confirm-scheduled", { note: "" }, "Scheduled payments confirmed")}
            />
            <Button
              className="w-auto"
              size="sm"
              text={warn ? "Accept and continue" : "Mark matching done"}
              loading={busy}
              onClick={() => complete("matching")}
            />
          </div>
          {warn && (
            <Field
              label="Reason for accepting the warning (logged)"
              id="cl-note"
            >
              <Textarea
                id="cl-note"
                value={note}
                maxLength={500}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
          )}
        </div>
      );
    if (id === "generate")
      return (
        <Button
          className="w-fit"
          size="sm"
          text="Generate journals"
          loading={busy}
          onClick={() => run("generate", {}, "Generating journals. The step completes when the batch is ready.")}
        />
      );
    if (id === "reconcile" && initial.reconciliations.length)
      return (
        <div className="flex flex-col gap-3">
          <DataGrid
            caption="Subledger versus general ledger"
            head={["Check", "Books", "GL", "Difference"]}
            right={[1, 2, 3]}
            rows={initial.reconciliations.map((r) => [r.label, money(r.books), money(r.gl), <span key="d" className={cn(!r.ok && "text-content-error")}>{money(r.diff)}</span>])}
          />
          {warn && (
            <Field label="Reason for accepting the warning (logged)" id="cl-note">
              <Textarea id="cl-note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
            </Field>
          )}
          <Button className="w-fit" size="sm" text={warn ? "Accept and continue" : "Mark done"} loading={busy} onClick={() => complete(id)} />
        </div>
      );
    if (id === "post")
      return (
        <div className="flex flex-wrap items-end gap-2">
          <Field label="ERP document reference" id="cl-erp">
            <Input
              id="cl-erp"
              value={erp}
              maxLength={100}
              onChange={(e) => setErp(e.target.value)}
              placeholder="e.g. SAP 5100004412"
              className="h-9 w-64"
            />
          </Field>
          <Button
            className="w-auto"
            size="sm"
            text="Mark as posted"
            disabled={!erp.trim() || !initial.batchCode}
            loading={busy}
            onClick={() =>
              postBatch.mutate(
                { code: initial.batchCode!, erpRef: erp.trim() },
                { onSuccess: () => { toast.success("Batch marked as posted"); setErp(""); }, onError: (e) => toast.error(e.message) },
              )
            }
          />
        </div>
      );
    return (
      <div className="flex flex-col gap-3">
        {warn && (
          <Field label="Reason for accepting the warning (logged)" id="cl-note">
            <Textarea id="cl-note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
          </Field>
        )}
        <Button
          className="w-fit"
          size="sm"
          text={warn ? "Accept and continue" : id === "approve" ? "Approve batch" : "Mark done"}
          loading={busy}
          onClick={() => complete(id)}
        />
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-display font-medium tracking-[-0.01em] text-content-emphasis">
          {monthLabel(period)} close
        </h2>
        <ToneBadge tone={locked ? "positive" : "info"}>
          {locked ? "Locked" : "In progress"}
        </ToneBadge>
        <span className="text-xs text-content-subtle">
          Started {initial.startedAt ? date(initial.startedAt) : ""} by {memberName(initial.startedBy)}
        </span>
      </div>
      <ol className="flex flex-wrap gap-2">
        {periods.slice(-6).map((p) => (
          <li key={p.key}>
            <ToneBadge
              tone={
                p.status === "locked"
                  ? "positive"
                  : p.key === period
                    ? "info"
                    : "neutral"
              }
            >
              {month(p.key)} · {p.status}
            </ToneBadge>
          </li>
        ))}
      </ol>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ol className="flex flex-col gap-3">
          {STEPS.map((s, i) => {
            const st = stepOf(s.id),
              isDone = st === "done" || st === "warning",
              cur = s.id === current && !locked;
            const meta = steps.find((x) => x.id === s.id);
            return (
              <li
                key={s.id}
                className={cn(
                  "flex flex-col gap-3 rounded-xl border bg-bg-default p-4",
                  cur
                    ? "border-brand-500 ring-4 ring-brand-500/10"
                    : "border-border-subtle",
                )}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-full text-xs font-medium",
                      isDone
                        ? "bg-brand-600 text-pure-white"
                        : cur
                          ? "bg-brand-600 text-white"
                          : "border border-border-default text-content-subtle",
                    )}
                  >
                    {isDone ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className="flex-1 text-sm text-content-emphasis">
                    {s.title}
                  </span>
                  <ToneBadge
                    tone={
                      st === "warning"
                        ? "warning"
                        : isDone
                          ? "positive"
                          : cur
                            ? "info"
                            : "neutral"
                    }
                  >
                    {st === "warning"
                      ? "Done with warning"
                      : isDone
                        ? "Done"
                        : cur
                          ? "Ready"
                          : "Waiting"}
                  </ToneBadge>
                  <span className="text-xs text-content-subtle">
                    {isDone
                      ? `${memberName(meta?.doneBy)} · ${meta?.doneAt ? date(meta.doneAt) : ""}`
                      : s.who}
                  </span>
                </div>
                {meta?.note && (
                  <p className="text-xs text-content-subtle">
                    &quot;{meta.note}&quot;
                  </p>
                )}
                {cur && body(s.id)}
              </li>
            );
          })}
        </ol>
        <Card title="Close summary" className="h-fit">
          <KeyValue
            items={[
              ["Lease liability", money(S?.liability)],
              ["Interest (YTD)", money(S?.interestYtd)],
              ["Payments (YTD)", money(S?.paymentsYtd)],
            ]}
          />
          {!locked && !current && (
            <Button
              className="mt-4"
              size="sm"
              icon={<Lock className="size-4" />}
              text={`Lock ${monthLabel(period)}`}
              onClick={() => setLockOpen(true)}
            />
          )}
        </Card>
      </div>
      {locked && (
        <Banner
          variant="info"
          title={`${monthLabel(period)} is locked.`}
          description="Journals and schedules are view only."
          action={
            <Button
              className="w-auto"
              size="sm"
              variant="secondary"
              text="Reopen"
              onClick={() => setReopenOpen(true)}
            />
          }
        />
      )}

      <ConfirmModal
        open={lockOpen}
        onOpenChange={setLockOpen}
        title={`Lock ${monthLabel(period)}?`}
        description="Journals and schedules for the period become view only."
        confirmText="Lock period"
        onConfirm={() => run("lock", { confirm: period }, `${monthLabel(period)} locked`)}
      />
      <Modal
        open={reopenOpen}
        onOpenChange={setReopenOpen}
        title={`Reopen ${monthLabel(period)}?`}
        showTitle
      >
        <div className="flex flex-col gap-4 p-6">
          <p className="text-sm text-content-subtle">
            Reopening is audited and reverses the posted batch.
          </p>
          <Field
            label="Reason (logged)"
            id="cl-reason"
            help="At least 10 characters"
          >
            <Textarea
              id="cl-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button
              className="w-auto"
              variant="secondary"
              text="Cancel"
              onClick={() => setReopenOpen(false)}
            />
            <Button
              className="w-auto"
              variant="danger"
              text="Reopen period"
              disabled={reason.trim().length < 10}
              loading={busy}
              onClick={() =>
                run("reopen", { reason: reason.trim() }, "Period reopened · logged", () => {
                  setReason("");
                  setReopenOpen(false);
                })
              }
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
