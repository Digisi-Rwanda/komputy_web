"use client";
import { useState } from "react";
import { Inbox } from "lucide-react";
import { useAccessRequests, useDecideRequest, type AccessRequestDto } from "@/lib/hooks/access";
import { Button } from "@/components/app/atoms/Button";
import { Field, Textarea } from "@/components/app/atoms/Field";
import { Avatar } from "@/components/app/atoms/Misc";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { EmptyState } from "@/components/app/molecules/Cards";
import { Segmented } from "@/components/app/molecules/Controls";
import { Modal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { AdminHead, Gate, MONO, Panel } from "./Section";

const KIND = { grant: "Product access", role: "Role change", service: "New product" } as const;
type Decision = "approved" | "declined" | "forwarded";
const DONE: Record<Decision, string> = { approved: "Approved", declined: "Declined", forwarded: "Forwarded to Komputy" };
const VERB: Record<Decision, string> = { approved: "Approve", declined: "Decline", forwarded: "Forward to Komputy" };

/** Requests from members (product access, role changes) and for new products; owners and admins decide. */
export function AdminRequests() {
  const q = useAccessRequests();
  const decide = useDecideRequest();
  const [show, setShow] = useState<"open" | "all">("open");
  const [pending, setPending] = useState<{ r: AccessRequestDto; d: Decision } | null>(null);
  const [reply, setReply] = useState("");
  const submit = () => {
    if (!pending) return;
    decide.mutate({ id: pending.r.id, decision: pending.d, reply: reply.trim() || undefined }, {
      onSuccess: () => { toast(`${DONE[pending.d]}: ${pending.r.who}`); setPending(null); setReply(""); },
    });
  };
  return (
    <div className="grid gap-6">
      <AdminHead />
      <Gate q={q}>{() => {
        const rows = (q.data ?? []).filter((r) => show === "all" || r.status === "open");
        const open = (q.data ?? []).filter((r) => r.status === "open").length;
        return (
          <Panel id="requests" title={`Access requests · ${open} open`} action={<Segmented label="Show" value={show} onChange={setShow} size="sm" items={[{ value: "open", label: "Open" }, { value: "all", label: "All" }]} />}>
            {rows.length === 0 ? (
              <EmptyState icon={Inbox} title={show === "open" ? "Nothing waiting" : "No requests yet"} className="border-0">When a member asks for a product or a role, it shows up here.</EmptyState>
            ) : (
              <ul className="divide-y divide-line">
                {rows.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-start gap-4 p-4">
                    <Avatar name={r.who} />
                    <div className="min-w-0 flex-1 basis-64 text-sm">
                      <p className="font-medium text-ink">{r.who} <span className="font-normal text-body">· {r.title}</span></p>
                      <p className={`${MONO} mt-1 text-body`}>{KIND[r.kind]} · {r.current} → {r.requested} · {r.age}</p>
                      {r.note && <p className="mt-2 border-l-2 border-line-2 pl-3 text-body">“{r.note}”</p>}
                      <p className="mt-1 text-xs text-subtle">{r.meta}</p>
                    </div>
                    {r.status === "open" ? (
                      <div className="flex flex-wrap gap-2">
                        {r.kind === "service" && <Button onClick={() => setPending({ r, d: "forwarded" })}>Forward</Button>}
                        <Button onClick={() => setPending({ r, d: "declined" })}>Decline</Button>
                        <Button variant="primary" onClick={() => setPending({ r, d: "approved" })}>Approve</Button>
                      </div>
                    ) : <StatusChip status={r.status === "approved" ? "approved" : r.status === "forwarded" ? "pending" : "terminated"} />}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        );
      }}</Gate>
      <Modal open={!!pending} onOpenChange={(o) => !o && (setPending(null), setReply(""))} title={pending ? `${VERB[pending.d]} · ${pending.r.who}` : ""} description={pending ? `${KIND[pending.r.kind]}: ${pending.r.current} → ${pending.r.requested}` : undefined}>
        <div className="grid gap-4">
          <Field label="Reply (optional)" id="req-reply" hint="Sent to the requester with your decision.">
            <Textarea id="req-reply" value={reply} onChange={(e) => setReply(e.target.value)} maxLength={500} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setPending(null)}>Cancel</Button>
            <Button variant={pending?.d === "declined" ? "danger" : "primary"} loading={decide.isPending} onClick={submit}>{pending ? VERB[pending.d] : ""}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
