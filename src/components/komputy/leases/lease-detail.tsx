"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Download, FileText, Lock } from "lucide-react";
import { toast } from "sonner";
import { ActivityFeed } from "@/components/blocks/dashboard/activity-feed";
import { Banner } from "@/components/blocks/dashboard/banner";
import { FileUpload } from "@/components/composed/file-upload";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { showCode } from "@/lib/code";
import { uploadLeaseDocument } from "@/lib/api/upload";
import { download, toCsv } from "@/lib/csv";
import { bytes, date, moneyFromDecimal as money, month, percentFromDecimal } from "@/lib/format";
import { currentPeriod, usePeriods } from "@/lib/leases/close";
import { docUrl, useDeleteDoc, useLease, useLeaseAudit, useSchedule, useWithdraw, type LeaseDetail as Lease, type Schedule } from "@/lib/leases/register";
import { openUrl } from "@/lib/leases/reports";
import { memberNameOf, useLeasesSetup } from "@/lib/leases/setup";
import { qk } from "@/lib/query/keys";
import { AddEvent } from "./add-event";
import { Chip } from "./leases-header";
import { LeaseChart, yearDate } from "./lease-chart";
import {
  Card,
  DataGrid,
  KeyValue,
  Kpi,
  LEASE_STATUS,
  LinkButton,
  QueryState,
} from "./lease-ui";

const TABS = [
  ["summary", "Summary"],
  ["schedule", "Schedule"],
  ["journals", "Journals"],
  ["events", "Events & versions"],
  ["documents", "Documents"],
  ["audit", "Audit"],
] as const;

/** LB-03/LB-04 lease detail: summary, schedule, journals, versions, documents, audit. */
export function LeaseDetail({ leaseId, tab }: { leaseId: string; tab: string }) {
  const q = useLease(leaseId), sch = useSchedule(leaseId);
  return (
    <QueryState q={q} className="h-96">
      {q.data && <Body lease={q.data} view={sch.data ?? { exempt: null, engineVersion: null, computedAt: null, monthly: [], annual: [], journals: [] }} tab={tab} />}
    </QueryState>
  );
}

function Body({ lease, view, tab }: { lease: Lease; view: Schedule; tab: string }) {
  const qc = useQueryClient();
  const setup = useLeasesSetup().data, meId = setup?.meId, memberName = memberNameOf(setup);
  const period = currentPeriod(usePeriods().data) ?? new Date().toISOString().slice(0, 7);
  const currency = lease.currency;
  const auditQ = useLeaseAudit(tab === "audit" ? lease.id : "");
  const withdraw = useWithdraw(lease.id), deleteDoc = useDeleteDoc(lease.id);
  const [freq, setFreq] = useState("annual");
  const [uploading, setUploading] = useState(false);
  const [eventSent, setEventSent] = useState(false);
  const docs = lease.docs, versions = lease.versions;
  const withdrawn = false;
  const current =
    versions.filter((v) => v.status === "approved").at(-1) ?? versions.at(-1);
  const pending = withdrawn
    ? undefined
    : versions.find(
        (v) =>
          v.status === "in_review" ||
          v.status === "draft" ||
          v.status === "returned",
      );
  const rows = freq === "annual" ? view.annual : view.monthly;
  const first = view.monthly[0],
    nextPay = view.monthly.find((r) => r.month > period && Number(r.payments) > 0);
  const atPeriod = view.monthly.filter((r) => r.month <= period).at(-1);
  const liability = atPeriod?.liabClosing ?? current?.calculated?.liability ?? null,
    rou = atPeriod?.rouClosing ?? current?.calculated?.rou ?? null;
  const terms = (current?.terms ?? {}) as { commencementDate?: string; endDate?: string };
  const start = terms.commencementDate || undefined, end = terms.endDate || undefined;
  const rate = current?.rate?.value || null;
  const canEvent =
    view.monthly.length > 0 &&
    !view.exempt &&
    !pending &&
    !eventSent &&
    lease.status !== "terminated";
  const exportSchedule = () =>
    download(
      `${lease.code}-schedule.csv`,
      toCsv([
        [
          "Period",
          "Liability opening",
          "Interest",
          "Payments",
          "Liability closing",
          "Depreciation",
          "ROU closing",
        ],
        ...rows.map((r) => [
          r.month,
          r.liabOpening,
          r.interest,
          r.payments,
          r.liabClosing,
          r.depreciation,
          r.rouClosing,
        ]),
      ]),
    );
  const base = `/leases/register/${lease.id}`;

  return (
    <PageShell
      title={lease.name}
      breadcrumbs={[
        { name: "Lease Accounting", href: "/leases" },
        { name: "Register", href: "/leases/register" },
        { name: showCode(lease.code) },
      ]}
      description={
        <span className="flex flex-wrap items-center gap-2">
          <ToneBadge tone={LEASE_STATUS[lease.status][0]}>
            {LEASE_STATUS[lease.status][1]}
          </ToneBadge>
          <Chip>{showCode(lease.code)}</Chip>
          <Chip>IFRS 16</Chip>
          {current && (
            <Chip>
              v{current.n}
              {pending && pending !== current ? ` · v${pending.n} pending` : ""}
            </Chip>
          )}
          <span>
            {lease.counterparty} · {lease.assetClassLabel}
          </span>
        </span>
      }
      actions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            className="w-auto"
            icon={<Download className="size-4" />}
            text="Export schedule"
            disabledTooltip={rows.length ? undefined : "No schedule yet"}
            onClick={exportSchedule}
          />
          {canEvent && (
            <AddEvent
              lease={lease}
              currency={currency}
              onSubmitted={() => setEventSent(true)}
            />
          )}
          {pending?.status === "in_review" && pending.createdBy === meId && (
            <Button
              variant="outline"
              className="w-auto"
              text="Withdraw"
              loading={withdraw.isPending}
              onClick={() =>
                withdraw.mutate(lease.rev, { onSuccess: () => toast.success("Submission withdrawn"), onError: (e) => toast.error(e.message) })
              }
            />
          )}
        </div>
      }
      tabs={TABS.map(([t, l]) => ({
        name:
          t === "events" && versions.length
            ? `${l} (${versions.length})`
            : t === "documents" && docs.length
              ? `${l} (${docs.length})`
              : l,
        href: `${base}/${t}`,
      }))}
    >
      {pending && pending !== current && (
        <Banner
          variant="warning"
          title={`v${pending.n} (${pending.event}) is ${pending.status.replace("_", " ")}${pending.status === "in_review" ? ". A reviewer approves it in the Inbox" : ""}.`}
          action={
            <LinkButton
              href="/leases/inbox"
              variant="secondary"
              className="h-8"
            >
              Open inbox
            </LinkButton>
          }
        />
      )}
      {eventSent && (
        <Banner
          variant="info"
          title="Event submitted. A reviewer approves it in the Inbox."
        />
      )}
      {view.exempt && (
        <Banner
          variant="info"
          title={`Exempt (${String((versions[0]?.assessment as { exemption?: string } | null)?.exemption ?? "short-term / low-value")}): payments are expensed; no ROU asset or liability on the balance sheet.`}
        />
      )}

      {tab === "summary" && (
        <>
          <Kpi
            hero
            label={`Lease liability · ${month(period)}`}
            value={
              <>
                {currency} {money(liability ?? "0")}
              </>
            }
            meta={
              start && start > `${period}-31`
                ? `Commences ${date(start)}`
                : end
                  ? `Ends ${date(end)}`
                  : undefined
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="ROU asset" value={money(rou ?? "0")} />
            <Kpi
              label="Rate"
              value={
                rate ? percentFromDecimal(rate) : "Not set"
              }
              meta={
                current?.rate?.source === "override"
                  ? "Override · justified"
                  : "Curve rate"
              }
            />
            <Kpi
              label="Term"
              value={
                view.monthly.length
                  ? `${view.monthly.length} months`
                  : "Not set"
              }
              meta={end ? `Ends ${date(end)}` : undefined}
            />
            <Kpi
              label="Next payment"
              value={nextPay ? money(nextPay.payments) : "None"}
              meta={nextPay ? month(nextPay.month) : undefined}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Contract">
              <KeyValue
                columns={2}
                items={[
                  ["Counterparty", lease.counterparty],
                  ["Cost centre / ref", lease.costCentre || "Not set"],
                  ["Location", lease.location || "Not set"],
                  ["Commencement", start ? date(start) : "Not set"],
                  [
                    "Initial liability",
                    first ? money(first.liabOpening) : "Not calculated",
                  ],
                ]}
              />
            </Card>
            <Card title="Approval">
              <KeyValue
                items={[
                  [
                    "Prepared",
                    current
                      ? `${memberName(current.createdBy)} · ${current.createdAt ? date(current.createdAt) : ""}`
                      : "Not yet",
                  ],
                  [
                    "Decision",
                    current?.decidedBy
                      ? `${memberName(current.decidedBy)} · ${current.decidedAt ? date(current.decidedAt) : ""}`
                      : "Pending",
                  ],
                  ["Comment", current?.comments.at(-1)?.text ?? "None"],
                ]}
              />
            </Card>
          </div>
          {lease.status === "approved" && (
            <p className="flex items-center gap-2 text-xs text-content-subtle">
              <Lock className="size-3.5" />
              Approved leases change only through events, which create a new
              version.
              <CheckCircle2 className="size-3.5 text-content-success" />
            </p>
          )}
        </>
      )}

      {tab === "schedule" &&
        (rows.length ? (
          <>
            <ToggleGroup
              className="w-fit"
              selected={freq}
              selectAction={setFreq}
              options={[
                { value: "annual", label: "Annual (FY)" },
                { value: "monthly", label: "Monthly" },
              ]}
            />
            <Card title="Liability and ROU">
              <LeaseChart
                data={view.annual.map((r) => ({
                  date: yearDate(r.month.replace(/\D/g, "")),
                  values: { l: Number(r.liabClosing), r: Number(r.rouClosing) },
                }))}
                series={[
                  { id: "l", label: "Liability", color: "text-brand-600" },
                  { id: "r", label: "ROU", color: "text-content-info" },
                ]}
              />
            </Card>
            <DataGrid
              className="max-h-[60vh]"
              caption="Amortisation schedule"
              head={[
                "Period",
                "Opening",
                "Interest",
                "Payments",
                "Closing",
                "Depreciation",
                "ROU carrying",
              ]}
              right={[1, 2, 3, 4, 5, 6]}
              rowClassName={(i) =>
                rows[i].hasEvent ? "bg-bg-warning" : undefined
              }
              rows={rows.map((r) => [
                <span key="p">
                  {freq === "annual" ? r.month : month(r.month)}
                  {r.hasEvent && (
                    <Badge variant="amber" className="ml-2">
                      event
                    </Badge>
                  )}
                </span>,
                money(r.liabOpening),
                money(r.interest),
                money(r.payments),
                money(r.liabClosing),
                money(r.depreciation),
                money(r.rouClosing),
              ])}
            />
            <p className="font-mono text-xs text-content-subtle">
              Calculated by {view.engineVersion} · {view.computedAt ? date(view.computedAt) : ""} ·
              last period absorbs rounding
            </p>
          </>
        ) : (
          <Banner
            variant="info"
            title={`No schedule yet: ${lease.status === "draft" || lease.status === "submitted" ? "it's created when the lease is approved" : "exempt lease"}.`}
          />
        ))}

      {tab === "journals" &&
        (view.journals.length ? (
          <>
            <DataGrid
              className="max-h-[60vh]"
              caption="Journal entries"
              head={["Date", "Entry", "Account", "Debit", "Credit"]}
              right={[3, 4]}
              rows={view.journals.map((l, i, all) => {
                const head =
                  i === 0 ||
                  all[i - 1].date !== l.date ||
                  all[i - 1].kind !== l.kind;
                return [
                  head ? date(l.date) : "",
                  head ? l.memo : "",
                  <span key="a" className="font-mono text-xs">
                    {l.account}
                  </span>,
                  Number(l.debit) ? money(l.debit) : "",
                  Number(l.credit) ? money(l.credit) : "",
                ];
              })}
            />
            <ToneBadge tone="positive">
              Every entry balances (engine checked)
            </ToneBadge>
          </>
        ) : (
          <Banner variant="info" title="No journals for this lease yet." />
        ))}

      {tab === "events" && (
        <ol className="relative flex flex-col gap-5 border-l border-border-subtle pl-6">
          {[...versions].reverse().map((v) => (
            <li key={v.id} className="relative">
              <span
                className={`absolute -left-[29px] top-1.5 size-2.5 rounded-full ${v.status === "approved" ? "bg-content-success" : "bg-content-warning"}`}
              />
              <p className="text-sm text-content-emphasis">
                <Badge variant="gray" className="mr-2">
                  v{v.n}
                </Badge>
                {v.n === 1 ? "Initial recognition" : `Event · ${v.event}`} ·{" "}
                {v.status.replace("_", " ")}
                {v.effectiveDate && v.n > 1
                  ? ` · effective ${date(v.effectiveDate)}`
                  : ""}
              </p>
              <p className="mt-1 text-xs text-content-subtle">
                {memberName(v.createdBy)} · {v.createdAt ? date(v.createdAt) : ""}
                {v.decidedBy ? ` · decided by ${memberName(v.decidedBy)}` : ""}
              </p>
              {v.reason && (
                <p className="text-xs text-content-subtle">
                  &quot;{v.reason}&quot;
                </p>
              )}
            </li>
          ))}
          {!versions.length && (
            <li className="text-sm text-content-subtle">No versions.</li>
          )}
        </ol>
      )}

      {tab === "documents" && (
        <div className="flex flex-col gap-4">
          <FileUpload
            accept="documents"
            variant="default"
            className="h-28"
            maxFileSizeMB={25}
            accessibilityLabel="Upload document"
            content={
              <span className="text-sm text-content-subtle">
                Upload a document · PDF or image up to 25 MB
              </span>
            }
            loading={uploading}
            onChange={({ file }) => {
              setUploading(true);
              uploadLeaseDocument(lease.id, file)
                .then(() => {
                  toast.success(`${file.name} uploaded`);
                  return qc.invalidateQueries({ queryKey: qk.leases.lease(lease.id) });
                })
                .catch((e: Error) => toast.error(e.message))
                .finally(() => setUploading(false));
            }}
            onError={(m) => toast.error(m)}
          />
          <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
            {docs.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center gap-3 px-5 py-3"
              >
                <FileText aria-hidden className="size-4 text-content-subtle" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-content-emphasis">
                    {d.name}
                  </span>
                  <span className="block text-xs text-content-subtle">
                    {bytes(d.size)} · uploaded by {memberName(d.uploadedBy)} · {d.uploadedAt ? date(d.uploadedAt) : ""}
                  </span>
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-auto"
                  icon={<Download className="size-4" />}
                  text="Download"
                  onClick={() => openUrl(docUrl(lease.id, d.id)).catch((e: Error) => toast.error(e.message))}
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="w-auto"
                  text="Remove"
                  onClick={() => deleteDoc.mutate(d.id, { onSuccess: () => toast.success(`${d.name} removed`), onError: (e) => toast.error(e.message) })}
                />
              </li>
            ))}
            {!docs.length && (
              <li className="px-5 py-6 text-center text-sm text-content-subtle">
                No documents yet.
              </li>
            )}
          </ul>
        </div>
      )}

      {tab === "audit" && (
        <Card>
          <QueryState q={auditQ}>
          <ActivityFeed
            items={(auditQ.data ?? []).map((a, i) => ({
              id: String(i),
              actor: { name: a.actor },
              action: a.action,
              detail: a.object,
              time: date(a.at),
            }))}
          />
          </QueryState>
        </Card>
      )}

      <LinkButton href="/leases/register" variant="outline" className="w-fit">
        Back to register
      </LinkButton>
    </PageShell>
  );
}
