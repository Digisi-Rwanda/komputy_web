"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Clock } from "lucide-react";
import { ModalFooter, ModalHeader, ModalShell } from "@/components/blocks/modals/modal-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";
import { useAskAdmin, useStartTrial } from "@/lib/workspace/requests";
import type { ServiceId } from "@/types/domain";

/** AC3: trial terms and acknowledgement, then lands on the service with the trial-ready card. */
function StartTrial({ service, name, terms }: { service: ServiceId; name: string; terms: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const trial = useStartTrial();
  return (
    <>
      <Button variant="brand" size="lg" className="w-fit" text="Start 14 day trial" onClick={() => setOpen(true)} />
      <ModalShell open={open} onOpenChange={setOpen}>
        <ModalHeader title={`Start your ${name} trial`} />
        <div className="flex flex-col gap-4 px-4 py-6 sm:px-6">
          <dl className="border-border-subtle divide-border-subtle divide-y rounded-lg border">
            {terms.map((t) => { const [k, v] = t.split(" · "); return <div key={k} className="flex gap-4 px-4 py-2.5 text-sm"><dt className="text-content-subtle w-20 shrink-0 text-xs font-medium uppercase tracking-wide">{k}</dt><dd className="text-content-default">{v}</dd></div>; })}
          </dl>
          <label className="text-content-default flex items-start gap-2 text-sm"><Checkbox checked={ack} onCheckedChange={(c) => setAck(c === true)} />I understand trial outputs are not for statutory reporting.</label>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => setOpen(false)} />
          <Button variant="brand" className="h-8 w-fit px-3" text="Start trial" disabled={!ack} loading={trial.isPending}
            onClick={() => trial.mutate({ service, ack }, { onSuccess: () => { setOpen(false); toast.success(`${name} trial started`); router.push(service === "leases" ? "/leases/setup?trial=started" : `/${service}?trial=started`); }, onError: (e) => toast.error(e.message) })} />
        </ModalFooter>
      </ModalShell>
    </>
  );
}

/** AC2 member path: ask a workspace admin; the request lands in their Requests list. */
function AskAdmin({ service, name, admins, onSent }: { service: ServiceId; name: string; admins: { id: string; name: string }[]; onSent: (ref: string) => void }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState(admins[1]?.id ?? "");
  const [note, setNote] = useState("");
  const ask = useAskAdmin();
  return (
    <>
      <Button variant="brand" size="lg" className="w-fit" text="Ask my admin" onClick={() => setOpen(true)} />
      <ModalShell open={open} onOpenChange={setOpen}>
        <form onSubmit={(e) => { e.preventDefault(); ask.mutate({ service, note: note || undefined, adminId: to || undefined }, { onSuccess: (r) => { setOpen(false); toast.success(`Request sent to ${r.to ?? "your admin"}`, { description: `Ref ${r.ref}` }); onSent(r.ref); }, onError: (err) => toast.error(err.message) }); }}>
          <ModalHeader title={`Ask for ${name}`} description="Your workspace admin decides whether to start a trial or request access." />
          <div className="flex flex-col gap-4 px-4 py-6 sm:px-6">
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">Send to
              <Select value={to} onChange={(e) => setTo(e.target.value)}>{admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></label>
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium"><span>Why do you need it? <span className="text-content-subtle font-normal">Optional</span></span>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="I review month end close for the property portfolio." /></label>
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => setOpen(false)} />
            <Button type="submit" className="h-8 w-fit px-3" text="Send request" loading={ask.isPending} />
          </ModalFooter>
        </form>
      </ModalShell>
    </>
  );
}

/** Request sent: what happens next (AC4 requested state). */
export function RequestedNotice({ requestedAt = "today", code }: { requestedAt?: string; code?: string }) {
  return (
    <div role="status" className="border-brand-200 bg-brand-50/60 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3">
      <Clock aria-hidden className="text-brand-600 size-4" />
      <p className="text-content-emphasis flex-1 text-sm">Request sent {requestedAt} · We&apos;ll contact you within 1 business day.</p>
      {code && <span className="text-content-subtle font-mono text-xs">Ref {code}</span>}
    </div>
  );
}

/** AC1/AC2 action row: one primary action, role dependent. */
export function LockedActions({ service, name, admin, terms, admins, live, initialRequested, pending }: { service: ServiceId; name: string; admin: boolean; terms: string[]; admins: { id: string; name: string }[]; live: boolean; initialRequested?: boolean; pending?: { ref: string; at: string } | null }) {
  const [sent, setSent] = useState<string | null>(pending ? pending.ref : initialRequested ? "" : null);
  const at = pending ? `on ${new Date(pending.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : initialRequested ? "earlier" : "today";
  if (sent !== null) return <RequestedNotice requestedAt={at} code={sent || undefined} />;
  if (!live) return (
    <div className="flex flex-wrap items-center gap-3">
      <LinkButton href={`/services/${service}`} text="Join the waitlist" variant="brand" className="h-11 px-4 text-base" />
      <LinkButton href={`/contact?topic=design-partner&services=${service}`} text="Become a design partner" variant="secondary" className="h-11 px-4 text-base" />
    </div>
  );
  if (!admin) return (
    <div className="flex flex-wrap items-center gap-4">
      <AskAdmin service={service} name={name} admins={admins} onSent={setSent} />
      <Link href={`/services/${service}`} className="text-content-emphasis text-sm underline-offset-2 hover:underline">What is {name}?</Link>
    </div>
  );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <StartTrial service={service} name={name} terms={terms} />
      <LinkButton href={`/contact?topic=quote&services=${service}`} text="Request access" variant="secondary" className="h-11 px-4 text-base" />
      <Link href="/pricing" className="text-content-emphasis text-sm underline-offset-2 hover:underline">See pricing</Link>
    </div>
  );
}
