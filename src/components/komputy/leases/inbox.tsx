"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Info,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { EmptyState } from "@/components/composed/empty-state";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { TabSelect } from "@/components/ui/tab-select";
import { Textarea } from "@/components/ui/textarea";
import { moneyFromDecimal as money } from "@/lib/format";
import { age, useInbox, type InboxItem } from "@/lib/leases/inbox";
import { useLeaseDecision } from "@/lib/leases/register";
import { useLeasesSetup, useSetupDecision } from "@/lib/leases/setup";
import { Field, KeyValue, LinkButton, QueryState } from "./lease-ui";

const ICON = {
  lease: FileText,
  setup: Settings,
  event: RefreshCw,
  journal: BookOpen,
};
type Tab = "waiting" | "mine" | "done";

/** LC-01 approvals inbox + decision sheet. Segregation of duties: you can't approve what you submitted. */
export function Inbox() {
  const [tab, setTab] = useState<Tab>("waiting");
  const q = useInbox(), meId = useLeasesSetup().data?.meId;
  const items = q.data?.waiting ?? [], mySubmissions = q.data?.submitted ?? [], done = q.data?.done ?? [];
  const leaseDecision = useLeaseDecision(), setupDecision = useSetupDecision();
  const busy = leaseDecision.isPending || setupDecision.isPending;
  const [open, setOpen] = useState<InboxItem | null>(null);
  const [comment, setComment] = useState("");
  const list =
    tab === "waiting" ? items : tab === "mine" ? mySubmissions : done;
  const self = open?.byId === meId;
  const decide = (approve: boolean) => {
    if (!open) return;
    const text = comment.trim();
    const opts = {
      onSuccess: () => {
        toast.success(approve ? `${open.title.split(" · ").at(-1)} approved` : `Returned to ${open.by}`);
        setOpen(null);
        setComment("");
      },
      onError: (e: Error) => toast.error(e.message),
    };
    if (open.type === "setup") setupDecision.mutate({ kind: open.setupKind!, version: open.version!, approve, comment: text }, opts);
    else leaseDecision.mutate({ id: open.leaseId!, rev: open.rev!, approve, text }, opts);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-1 overflow-x-auto px-1"><TabSelect<Tab>
        selected={tab}
        onSelect={setTab}
        options={[
          { id: "waiting", label: `Waiting for me (${items.length})` },
          { id: "mine", label: `Submitted by me (${mySubmissions.length})` },
          { id: "done", label: `Done (${done.length})` },
        ]}
        className="[&_*]:whitespace-nowrap"
      /></div>
      {q.isPending || q.isError ? (
        <QueryState q={q}>{null}</QueryState>
      ) : list.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="You're all caught up"
          description="New items appear here when someone submits them."
          className="rounded-xl border border-border-subtle py-16"
        />
      ) : (
        <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
          {list.map((i) => {
            const I = ICON[i.type];
            return (
              <li
                key={i.id}
                className="flex flex-wrap items-center gap-3 px-4 py-3"
              >
                <span className="inline-flex size-9 items-center justify-center shrink-0 rounded-full bg-mint-100 text-brand-800">
                  <I className="size-4" />
                </span>
                <span className="min-w-0 flex-1 basis-[calc(100%-3rem)] sm:basis-0">
                  <span className="block text-sm text-content-emphasis">
                    {i.title}
                  </span>
                  <span className="block text-xs text-content-subtle">
                    {i.meta}
                  </span>
                </span>
                {i.due && <ToneBadge tone="warning">Due today</ToneBadge>}
                <span className="ml-12 sm:ml-0 sm:w-14 sm:text-right text-xs text-content-subtle">
                  {age(i.at)}
                </span>
                {tab === "mine" ? (
                  <LinkButton
                    variant="secondary"
                    className="h-8"
                    href={`/leases/register/${i.leaseId}/summary`}
                  >
                    Edit and resubmit
                  </LinkButton>
                ) : (
                  tab === "waiting" &&
                  (i.type === "journal" ? (
                    <LinkButton className="h-8" href="/leases/journals">
                      Open
                    </LinkButton>
                  ) : (
                    <Button
                      size="sm"
                      className="w-auto"
                      text="Review"
                      onClick={() => setOpen(i)}
                    />
                  ))
                )}
              </li>
            );
          })}
        </ul>
      )}
      {tab === "mine" &&
        mySubmissions
          .filter((m) => m.returnComment)
          .map((m) => (
            <Banner
              key={m.id}
              variant="warning"
              title={`${m.lease} returned`}
              description={`"${m.returnComment}"`}
            />
          ))}

      <Sheet
        open={open !== null}
        onOpenChange={(v) => !v && setOpen(null)}
        contentProps={{
          style: { "--sheet-width": "640px" } as CSSProperties,
        }}
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle p-5">
              <div>
                <Sheet.Title>Approve {open.title.toLowerCase()}</Sheet.Title>
                <Sheet.Description>
                  Submitted by {open.by} · {age(open.at)} ago
                </Sheet.Description>
              </div>
              <Sheet.Close asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="rounded-md p-1 text-content-subtle hover:bg-bg-muted"
                >
                  <X className="size-4" />
                </button>
              </Sheet.Close>
            </div>
            <div className="flex flex-1 flex-col gap-5 p-5">
              {(open.type === "lease" || open.type === "event") && (
                <>
                  <KeyValue
                    columns={2}
                    items={[
                      ["Lease", open.lease ?? "None"],
                      ["Version", `v${open.version}`],
                      [
                        "Liability",
                        open.liability != null
                          ? money(open.liability)
                          : "Not calculated",
                      ],
                      [
                        "ROU asset",
                        open.rou != null ? money(open.rou) : "Not calculated",
                      ],
                    ]}
                  />
                  <Link
                    href={`/leases/register/${open.leaseId}/schedule`}
                    className="text-sm font-medium text-brand-700 hover:underline"
                  >
                    Open the full schedule
                  </Link>
                </>
              )}
              <p className="text-sm text-content-default">{open.meta}</p>
              <p className="flex items-center gap-2 text-sm text-content-default">
                <CheckCircle2 className="size-4 text-content-success" />
                Calculated by the engine; checks run on approval
              </p>
              <Field label="Comments (required if returning)" id="ib-comment">
                <Textarea
                  id="ib-comment"
                  value={comment}
                  maxLength={1000}
                  onChange={(e) => setComment(e.target.value)}
                />
              </Field>
              <p className="flex items-start gap-2 text-xs text-content-subtle">
                <Info className="mt-0.5 size-3.5" />
                {self
                  ? "You submitted this item, so you can't approve it."
                  : "Segregation of duties: you did not prepare this item."}
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border-subtle p-5">
              <Button
                variant="secondary"
                className="w-auto"
                text="Return with comments"
                disabledTooltip={
                  comment.trim().length < 3
                    ? "A comment is required to return"
                    : undefined
                }
                loading={busy}
                onClick={() => decide(false)}
              />
              <Button
                className="w-auto"
                text="Approve"
                disabledTooltip={
                  self ? "You can't approve your own submission." : undefined
                }
                loading={busy}
                onClick={() => decide(true)}
              />
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
