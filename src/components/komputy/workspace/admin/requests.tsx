"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Inbox, TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/composed/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { card } from "@/components/komputy/workspace/shared/section";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAccessRequests, useDecideRequest } from "@/lib/workspace/requests";
import type { AccessRequest } from "@/lib/workspace/types";

type Decision = "approved" | "declined" | "forwarded";
type Row = AccessRequest & { decision?: Decision };

/** CA5 member requests: list + detail with reply; SoD warning; inactive services forward to Komputy sales. */
export function Requests() {
  const q = useAccessRequests();
  const m = useDecideRequest();
  const rows: Row[] = (q.data ?? []).map((r) => ({ ...r, decision: r.status === "open" ? undefined : r.status }));
  const [tab, setTab] = useState("open");
  const [sel, setSel] = useState<string>();
  const [reply, setReply] = useState("");
  const open = rows.filter((r) => !r.decision);
  const list =
    tab === "open"
      ? open
      : rows.filter(
          (r) =>
            r.decision &&
            (tab === "approved"
              ? r.decision !== "declined"
              : r.decision === "declined"),
        );
  const cur = list.find((r) => r.id === sel) ?? list[0];
  const decide = (r: Row, decision: Decision) => {
    m.mutate({ id: r.id, decision, reply: reply || undefined }, { onError: (e) => toast.error(e.message), onSuccess: () => { setReply(""); toast.success(
      decision === "approved"
        ? `${r.who} now has ${r.requested}`
        : decision === "forwarded"
          ? "Forwarded to Komputy sales"
          : `Declined · ${r.who} was notified`,
    ); } });
  };
  const actions = (r: Row) =>
    r.kind === "service" ? (
      <>
        <span className="text-content-subtle mr-auto text-xs">
          Creates a request to our sales team.
        </span>
        <Button
          className="h-8 w-fit"
          text="Forward to Komputy"
          disabled={m.isPending}
          onClick={() => decide(r, "forwarded")}
        />
      </>
    ) : (
      <>
        <Button
          variant="secondary"
          className="h-8 w-fit"
          text="Decline"
          disabled={m.isPending}
          onClick={() => decide(r, "declined")}
        />
        <Button
          className="h-8 w-fit"
          text="Approve"
          disabled={m.isPending}
          onClick={() => decide(r, "approved")}
        />
      </>
    );

  return (
    <div className="flex flex-col gap-4">
      <ToggleGroup
        selected={tab}
        selectAction={setTab}
        options={[
          {
            value: "open",
            label: "Open",
            badge: open.length ? (
              <span className="bg-brand-600 rounded-full px-1.5 text-xs text-white">
                {open.length}
              </span>
            ) : undefined,
          },
          { value: "approved", label: "Approved" },
          { value: "declined", label: "Declined" },
        ]}
      />
      {q.isPending ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : q.isError ? (
        <div className={`${card} py-14`}>
          <EmptyState icon={TriangleAlert} title="Couldn't load requests" description={q.error.message} />
        </div>
      ) : list.length === 0 ? (
        <div className={`${card} py-14`}>
          <EmptyState
            icon={Inbox}
            title={tab === "open" ? "No open requests" : `Nothing ${tab} yet`}
            description="Members can ask for access from any locked screen."
          />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <ul className="flex flex-col gap-3">
            {list.map((r) => (
              <li key={r.id}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={cur?.id === r.id}
                  onClick={() => setSel(r.id)}
                  onKeyDown={(e) => e.key === "Enter" && setSel(r.id)}
                  className={cn(
                    "bg-bg-default focus-visible:ring-border-emphasis flex cursor-pointer flex-col gap-3 rounded-xl border p-4 outline-none transition-colors focus-visible:ring-2",
                    cur?.id === r.id
                      ? "border-brand-500 ring-brand-500/15 ring-4"
                      : "border-border-subtle hover:border-border-default",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Avatar identifier={r.who} className="size-8" />
                    <span className="min-w-0 flex-1">
                      <span className="text-content-emphasis block text-sm font-medium">
                        {r.title}
                      </span>
                      <span className="text-content-subtle block text-xs">
                        {r.meta}
                      </span>
                    </span>
                    <span className="text-content-muted shrink-0 text-xs">
                      {r.age}
                    </span>
                  </div>
                  {r.note && (
                    <p className="bg-bg-warning text-content-warning flex items-start gap-2 rounded-lg px-3 py-2 text-xs">
                      <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                      {r.note}
                    </p>
                  )}
                  {r.decision ? (
                    <ToneBadge
                      tone={r.decision === "declined" ? "neutral" : "positive"}
                    >
                      {r.decision === "forwarded"
                        ? "Forwarded to Komputy"
                        : r.decision === "approved"
                          ? "Approved"
                          : "Declined"}
                    </ToneBadge>
                  ) : (
                    <div
                      className="flex flex-wrap items-center justify-end gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {actions(r)}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {cur && (
            <aside
              className={`${card} flex h-fit flex-col gap-4 p-5 lg:sticky lg:top-6`}
            >
              <div className="flex items-center gap-3">
                <Avatar identifier={cur.who} className="size-9" />
                <span>
                  <span className="text-content-emphasis block text-sm font-medium">
                    {cur.who}
                  </span>
                  <span className="text-content-subtle block text-xs">
                    {cur.age}
                  </span>
                </span>
              </div>
              <dl className="flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-content-subtle text-xs">Current roles</dt>
                  <dd className="text-content-emphasis">{cur.current}</dd>
                </div>
                <div>
                  <dt className="text-content-subtle text-xs">Requested</dt>
                  <dd className="text-content-emphasis">{cur.requested}</dd>
                </div>
              </dl>
              {!cur.decision && cur.kind !== "service" && (
                <>
                  <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
                    Reply{" "}
                    <span className="text-content-subtle -mt-1 text-xs font-normal">
                      Optional
                    </span>
                    <Textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      maxLength={500}
                    />
                  </label>
                  <div className="flex justify-end gap-2">{actions(cur)}</div>
                </>
              )}
              <div className="border-border-subtle border-t pt-3">
                <p className="text-content-subtle mb-1.5 text-xs font-medium uppercase tracking-wide">
                  History
                </p>
                <p className="text-content-default text-xs">
                  Requested from the locked {cur.requested} screen · {cur.age}
                </p>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
