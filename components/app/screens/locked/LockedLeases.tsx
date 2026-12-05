"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { Field, Select, Textarea } from "@/components/app/atoms/Field";
import { Label, Skeleton } from "@/components/app/atoms/Misc";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Halftone } from "@/components/app/molecules/Halftone";
import { Cell, linkCls } from "@/components/app/screens/ecl/parts";
import { useSession } from "@/lib/auth/session";
import { productChip } from "@/lib/app/adapters/shell";
import { useAskAdmin, useLockedInfo, useRequestService, useStartTrial } from "@/lib/hooks/access";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Kigali" });

/** P34 right: Lease Accounting without access. Members ask an admin; admins start a trial or ask Komputy. */
export function LockedLeases() {
  const session = useSession();
  const ent = session.workspace.entitlements.find((e) => e.service === "leases");
  const admin = session.data?.workspaceRole === "owner" || session.data?.workspaceRole === "admin";
  const info = useLockedInfo("leases");
  const ask = useAskAdmin();
  const trial = useStartTrial();
  const more = useRequestService();
  const [to, setTo] = useState("");
  const [why, setWhy] = useState("");
  const [tried, setTried] = useState(false);
  const err = why.trim().length < 10 ? "Say in a sentence why you need it (10 characters at least)" : undefined;
  const admins = info.data?.admins ?? [];
  const sent = ask.data ?? more.data;
  const pending = info.data?.pending ?? (sent ? { ref: sent.ref, at: new Date().toISOString() } : null);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (err) return;
    if (admin) more.mutate({ kind: "access", service: "leases", note: why.trim() });
    else ask.mutate({ service: "leases", note: why.trim(), adminId: to || admins[0]?.id });
  };
  const state = ent?.state;
  const lead =
    !ent ? "Your workspace hasn't used Lease Accounting yet."
    : state === "trial-expired" || state === "expired" ? `Your trial ended${ent.trialEndsAt ? ` on ${day(ent.trialEndsAt)}` : ""}. Your leases stay available view only, nothing was deleted.`
    : state === "suspended" ? "Lease Accounting is suspended for this workspace. Your data stays available view only."
    : state === "requested" ? "Access has been requested and is waiting for a decision."
    : "Lease Accounting is available in this workspace.";

  return (
    <div className="relative mx-auto max-w-[760px] pt-24 sm:pt-32">
      <Halftone variant="building" className="pointer-events-none absolute -top-2 right-0 w-[min(420px,80%)] opacity-90" />
      <Cell className="relative">
        <p className="flex items-center gap-3"><Label>IFRS 16</Label><StatusChip status={productChip(state)} /></p>
        <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.4rem)] leading-tight tracking-[-0.03em] text-ink">Lease Accounting</h1>
        <p className="mt-2 max-w-lg font-ui text-body">{lead}</p>
        {ent?.quota && (
          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 [&>*]:-mr-px [&>*]:-mb-px">
            <div className="border border-line p-3.5">
              <dt className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">Leases</dt>
              <dd className="mt-1 font-mono text-lg text-ink tabular-nums">{ent.quota.used} / {ent.quota.limit} used</dd>
            </div>
          </dl>
        )}

        {state === "active" || state === "trial" ? (
          <Button variant="primary" href="/leases" className="mt-6">Open Lease Accounting <ArrowRight aria-hidden className="size-3.5" /></Button>
        ) : info.isPending ? (
          <Skeleton className="mt-6 h-40" />
        ) : pending ? (
          <div role="status" className="mt-6 flex gap-4 border border-line p-4">
            <Clock aria-hidden strokeWidth={1.5} className="size-6 shrink-0 text-blue" />
            <div className="font-ui">
              <p className="font-medium text-ink">Request {pending.ref} sent · {day(pending.at)}</p>
              <p className="text-sm text-body">You’ll get a notification when it’s decided.</p>
              {ent && <Link href="/leases" className={`${linkCls} mt-3`}>View my leases (read only) <ArrowRight className="size-3" /></Link>}
            </div>
          </div>
        ) : !ent && admin ? (
          <div className="mt-6 grid gap-3">
            <Label as="h2">Try it free</Label>
            <p className="font-ui text-sm text-body">Start a 14-day trial for this workspace. Trial outputs aren’t for statutory reporting.</p>
            <Button variant="primary" loading={trial.isPending} onClick={() => trial.mutate("leases")} className="justify-self-start">Start 14-day trial</Button>
          </div>
        ) : (
          <form onSubmit={send} noValidate className="mt-6 grid gap-4">
            <Label as="h2">{admin ? "Request full access" : "Ask an admin"}</Label>
            {!admin && (
              <Field label="Send request to" id="admin">
                <Select id="admin" value={to || admins[0]?.id || ""} onChange={(e) => setTo(e.target.value)} className="sm:max-w-xs" disabled={!admins.length}>
                  {admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </Select>
              </Field>
            )}
            <Field label="Why do you need it?" id="why" error={tried ? err : undefined}>
              <Textarea id="why" value={why} onChange={(e) => setWhy(e.target.value)} maxLength={500} placeholder="Nov close is due and I need to post journals." aria-invalid={tried && !!err} aria-required />
            </Field>
            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" variant="primary" loading={ask.isPending || more.isPending}>Send request</Button>
              {ent && <Link href="/leases" className={linkCls}>View my leases (read only) <ArrowRight className="size-3" /></Link>}
            </div>
          </form>
        )}
      </Cell>
    </div>
  );
}
