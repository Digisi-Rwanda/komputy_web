"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, MoreVertical, Plus, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { seatsLabel, skipReason, type EclRole, type InvitedDto, type LeasesRole, type MemberDto } from "@/lib/app/adapters/admin";
import { useInviteMembers, useMembers, useRemindMfa, useRemoveMember, useResetMemberMfa, useSeats, useResendInvite, useRevokeInvite, useSetMemberStatus, useSetServiceRole, useSetWorkspaceRole, useWorkspaceSecurity } from "@/lib/hooks/admin";
import { useSession } from "@/lib/auth/session";
import { useStepUp } from "@/lib/auth/step-up";
import { Button } from "@/components/app/atoms/Button";
import { Field, SearchInput, Select, Textarea } from "@/components/app/atoms/Field";
import { AdminHead, Gate, LINK, MONO, errText } from "./Section";
import { WorkspaceSecurityLive } from "./Security";
import { Avatar, Label } from "@/components/app/atoms/Misc";
import { ConfirmModal, Menu, Sheet } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";

const ECL_ROLES: [EclRole, string][] = [["analyst", "Analyst"], ["reviewer", "Reviewer"], ["viewer", "Viewer"], ["none", "No access"]];
const LEASES_ROLES: [LeasesRole, string][] = [["preparer", "Preparer"], ["reviewer", "Reviewer"], ["poster", "Poster"], ["viewer", "Viewer"], ["none", "No access"]];
const WS_ROLE = { owner: "Owner", admin: "Admin", member: "Member" } as const;
const ok = (msg: string) => ({ onSuccess: () => toast(msg), onError: (e: unknown) => toast(errText(e)) });

function RoleSelect<R extends string>({ label, value, roles, disabled, onChange }: { label: string; value: R; roles: [R, string][]; disabled?: boolean; onChange: (r: R) => void }) {
  return <Select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as R)} className="w-32">{roles.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select>;
}

function Row({ m, you, owner }: { m: MemberDto; you: boolean; owner: boolean }) {
  const stepUp = useStepUp(), reset = useResetMemberMfa(), remove = useRemoveMember();
  const [removing, setRemoving] = useState(false);
  const svc = useSetServiceRole(), ws = useSetWorkspaceRole(), status = useSetMemberStatus(), remind = useRemindMfa(), resend = useResendInvite(), revoke = useRevokeInvite();
  const busy = svc.isPending || ws.isPending || status.isPending;
  const disabled = m.status === "disabled";
  const invited = m.status === "invited";
  return (
    <tr className={cn("border-b border-line align-middle last:border-b-0", disabled && "text-subtle")}>
      <td className="max-w-[18rem] py-2.5 pr-3 pl-4">
        <div className="flex items-center gap-3">
          <Avatar name={m.name} tone="grey" />
          <div className="min-w-0">
            <p className="flex min-w-0 items-center gap-2 text-sm text-ink"><span className="truncate" title={m.name}>{m.name}</span>{you && <span className={cn(MONO, "shrink-0 border border-line-blue bg-wash px-1.5 text-blue")}>You</span>}</p>
            <p className="truncate text-xs text-body" title={m.email}>{m.email}</p>
          </div>
        </div>
      </td>
      <td className="px-3">
        {m.workspaceRole === "owner" || you ? (
          <span className="flex h-9 w-28 items-center justify-between border border-line bg-fill px-3 text-sm text-ink">{WS_ROLE[m.workspaceRole]} <span className={cn(MONO, "text-subtle")}>Locked</span></span>
        ) : (
          <Select aria-label={`Workspace role for ${m.name}`} value={m.workspaceRole} disabled={disabled || busy} onChange={(e) => ws.mutate({ id: m.id, role: e.target.value as "admin" | "member" }, ok(`${m.name} is now ${e.target.value === "admin" ? "an Admin" : "a Member"}`))} className="w-28">
            <option value="admin">Admin</option><option value="member">Member</option>
          </Select>
        )}
      </td>
      <td className="px-3"><RoleSelect label={`ECL role for ${m.name}`} value={m.ecl} roles={ECL_ROLES} disabled={disabled || busy} onChange={(role) => svc.mutate({ id: m.id, service: "ecl", role }, ok(`ECL role updated for ${m.name}`))} /></td>
      <td className="px-3"><RoleSelect label={`Leases role for ${m.name}`} value={m.leases} roles={LEASES_ROLES} disabled={disabled || busy} onChange={(role) => svc.mutate({ id: m.id, service: "leases", role }, ok(`Leases role updated for ${m.name}`))} /></td>
      <td className="px-3">
        {invited || disabled ? <span className="text-subtle" aria-label="Not applicable">-</span> : m.mfa ? (
          <span className={cn(MONO, "flex items-center gap-1.5 text-s1-ink")}><Check aria-hidden strokeWidth={2.5} className="size-3.5" />Authenticator</span>
        ) : (
          <span className="grid gap-0.5">
            <span className={cn(MONO, "flex items-center gap-1.5 text-s2-ink")}><TriangleAlert aria-hidden strokeWidth={2} className="size-3.5" />Not set</span>
            {you ? <Link href="/account/security" className={LINK}>Set up</Link> : <button type="button" disabled={remind.isPending} onClick={() => remind.mutate([m.id], ok(`Reminder sent to ${m.name}`))} className={cn(LINK, "text-left")}>Remind</button>}
          </span>
        )}
      </td>
      <td className="px-3">
        <div className="grid gap-0.5">
          <span className={cn(MONO, "flex items-center gap-1.5", m.status === "active" ? "text-ink" : invited ? "text-blue" : "text-subtle")}>
            <span aria-hidden className={cn("size-2", m.status === "active" ? "bg-s1" : invited ? "bg-blue" : "bg-off")} />{m.status}
          </span>
          {invited && <span className="flex gap-1.5"><button type="button" disabled={resend.isPending} onClick={() => resend.mutate(m.id, ok(`Invite resent to ${m.email}`))} className={LINK}>Resend</button>·<button type="button" disabled={revoke.isPending} onClick={() => revoke.mutate(m.id, ok(`Invite to ${m.email} revoked`))} className={LINK}>Revoke</button></span>}
          {disabled && <button type="button" disabled={busy} onClick={() => status.mutate({ id: m.id, status: "active" }, ok(`${m.name} re-enabled`))} className={cn(LINK, "text-left")}>Re-enable</button>}
          {m.lastActive && <span className={cn(MONO, "text-[0.62rem] text-subtle")}>{invited ? m.lastActive : `Active ${m.lastActive.toLowerCase() === "now" ? "now" : m.lastActive}`}</span>}
        </div>
      </td>
      <td className="pr-3 text-right">
        {!you && !invited && (
          <Menu
            items={m.workspaceRole === "owner"
              // Only the owner can reset the owner's two-step, and the owner row is never removable.
              ? [{ label: "Reset two-step", onSelect: () => {}, disabled: true }, { label: "Copy email", onSelect: () => navigator.clipboard?.writeText(m.email) }]
              : m.status !== "active"
              ? [{ label: "Copy email", onSelect: () => navigator.clipboard?.writeText(m.email) }, "separator", { label: "Remove from workspace", danger: true, onSelect: () => setRemoving(true) }]
              : [
                  { label: "Reset two-step", disabled: !m.mfa || reset.isPending, onSelect: () => stepUp((token) => reset.mutate({ id: m.id, token }, ok(`Two-step reset for ${m.name}. They'll set it up at next sign-in.`)), `Reset two-step verification for ${m.name}.`) },
                  { label: "Transfer ownership", onSelect: () => { location.href = "/admin/danger"; }, disabled: !owner || m.workspaceRole !== "admin" },
                  "separator",
                  { label: "Disable member", danger: true, onSelect: () => status.mutate({ id: m.id, status: "disabled" }, ok(`${m.name} disabled`)) },
                  { label: "Remove from workspace", danger: true, onSelect: () => setRemoving(true) },
                ]}
            trigger={<button type="button" aria-label={`Actions for ${m.name}`} className="grid size-8 place-items-center hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue"><MoreVertical strokeWidth={1.5} className="size-4" /></button>}
          />
        )}
        <ConfirmModal open={removing} onOpenChange={setRemoving} danger title={`Remove ${m.name}?`} description={`${m.email} loses access to this workspace. Their past work and audit history stay.`} confirmLabel="Remove"
          onConfirm={() => remove.mutate(m.id, ok(`${m.name} removed`))} />
      </td>
    </tr>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function InviteSheet({ open, onOpenChange, domains }: { open: boolean; onOpenChange: (o: boolean) => void; domains: string[] }) {
  const invite = useInviteMembers();
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [wsRole, setWsRole] = useState<"admin" | "member">("member");
  const [ecl, setEcl] = useState<EclRole>("analyst");
  const [leases, setLeases] = useState<LeasesRole>("viewer");
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState<InvitedDto | null>(null);
  const [err, setErr] = useState("");
  const bad = emails.filter((e) => !EMAIL.test(e) || (domains.length > 0 && !domains.some((d) => e.endsWith("@" + d))));
  const commit = () => {
    const add = draft.split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter((s) => s && !emails.includes(s));
    if (add.length) setEmails([...emails, ...add].slice(0, 50));
    setDraft("");
  };
  const close = (o: boolean) => { onOpenChange(o); if (!o) { setEmails([]); setResult(null); setErr(""); setMsg(""); } };
  const send = () => invite.mutate({ emails, workspaceRole: wsRole, roles: { ecl, leases }, message: msg.trim() || undefined }, {
    onSuccess: (r) => {
      toast(`${r.sent} invite${r.sent === 1 ? "" : "s"} sent`);
      if (r.skipped.length) { setResult(r); setEmails([]); } else close(false);
    },
    onError: (e) => setErr(errText(e)),
  });
  return (
    <Sheet
      open={open}
      onOpenChange={close}
      title="Invite members"
      width={420}
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>{result ? "Done" : "Cancel"}</Button>
          <Button variant="primary" loading={invite.isPending} disabledReason={!emails.length ? "Add at least one email" : bad.length ? "Fix the highlighted emails" : undefined} onClick={send}>
            Send {emails.length || ""} invite{emails.length === 1 ? "" : "s"}
          </Button>
        </>
      }
    >
      <div className="grid gap-6">
        {result && (
          <div role="status" className="flex items-start gap-2 border border-s2/30 bg-s2-wash px-3 py-2 text-sm text-ink">
            <TriangleAlert aria-hidden strokeWidth={1.5} className="mt-0.5 size-4 shrink-0 text-s2" />
            <div className="min-w-0">
              <p>{result.sent} sent, {result.skipped.length} skipped:</p>
              <ul className="mt-1 grid gap-0.5">{result.skipped.map((s) => <li key={s.email} className="flex flex-wrap gap-x-2"><span className="break-all">{s.email}</span><span className="text-body">{skipReason(s.reason)}</span></li>)}</ul>
            </div>
          </div>
        )}
        {err && <p role="alert" className="text-sm text-bad">{err}</p>}
        <section className="grid gap-2">
          <Label as="h3">Emails</Label>
          <div className="flex min-h-20 flex-wrap content-start gap-1.5 border border-line-2 p-2 focus-within:border-blue" onClick={(e) => (e.currentTarget.querySelector("input") as HTMLInputElement)?.focus()}>
            {emails.map((e) => (
              <span key={e} className={cn("inline-flex h-7 max-w-full items-center gap-1 border pl-2 text-[0.82rem]", bad.includes(e) ? "border-bad/40 bg-s3-wash text-bad" : "border-line bg-fill text-ink")}>
                <span className="truncate">{e}</span>
                <button type="button" aria-label={`Remove ${e}`} onClick={() => setEmails(emails.filter((x) => x !== e))} className="grid size-7 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"><X strokeWidth={1.5} className="size-3.5" /></button>
              </span>
            ))}
            <input
              aria-label="Add email addresses" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
              onKeyDown={(e) => { if (["Enter", ",", " ", "Tab"].includes(e.key) && draft) { e.preventDefault(); commit(); } else if (e.key === "Backspace" && !draft) setEmails(emails.slice(0, -1)); }}
              placeholder={emails.length ? "" : `name@${domains[0] ?? "company.com"}`} className="h-7 min-w-32 flex-1 text-sm outline-none"
            />
          </div>
          <p className={cn(MONO, bad.length ? "text-bad" : "text-body")} aria-live="polite">
            {bad.length ? `${bad.length} not on an allowed domain (${domains.join(", ")})` : `${emails.length} email${emails.length === 1 ? "" : "s"} · up to 50 at once`}
          </p>
        </section>
        <Field label={<Label>Workspace role</Label>} id="inv-role"><Select id="inv-role" value={wsRole} onChange={(e) => setWsRole(e.target.value as "admin" | "member")}><option value="member">Member</option><option value="admin">Admin</option></Select></Field>
        <section className="grid gap-2">
          <Label as="h3">Service roles</Label>
          <dl className="border border-line">
            <div className="grid grid-cols-[1fr_9rem] items-center gap-3 border-b border-line px-3 py-2">
              <dt className={MONO}>Expected Credit Loss</dt>
              <dd><RoleSelect label="Expected Credit Loss role" value={ecl} roles={ECL_ROLES} onChange={setEcl} /></dd>
            </div>
            <div className="grid grid-cols-[1fr_9rem] items-center gap-3 border-b border-line px-3 py-2">
              <dt className={MONO}>Lease Accounting</dt>
              <dd><RoleSelect label="Lease Accounting role" value={leases} roles={LEASES_ROLES} onChange={setLeases} /></dd>
            </div>
            <div className="grid grid-cols-[1fr_9rem] items-center gap-3 px-3 py-2">
              <dt className={cn(MONO, "text-subtle")}>Credit Score</dt>
              <dd className={cn(MONO, "flex h-9 items-center bg-fill px-3 text-subtle")}>Soon</dd>
            </div>
          </dl>
        </section>
        <Field label={<Label>Message (optional)</Label>} id="inv-msg">
          <Textarea id="inv-msg" rows={4} maxLength={500} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Welcome to Komputy. You'll prepare monthly ECL runs." />
        </Field>
      </div>
    </Sheet>
  );
}

export function Members() {
  const router = useRouter();
  const params = useSearchParams();
  const session = useSession();
  const me = session.user.email;
  const isOwner = session.data?.workspaceRole === "owner";
  const seats = useSeats().data;
  const q0 = useMembers();
  const sec = useWorkspaceSecurity();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const invite = params.get("invite") === "1";
  const setInvite = (o: boolean) => router.replace(o ? "/admin/members?invite=1" : "/admin/members", { scroll: false });

  return (
    <div className="grid gap-8">
      <AdminHead />
      <Gate q={q0}>{() => {
        const members = q0.data!;
        const active = members.filter((m) => m.status === "active").length;
        const invited = members.filter((m) => m.status === "invited").length;
        const shown = members.filter((m) => (role === "all" || m.workspaceRole === role) && (m.name + m.email).toLowerCase().includes(q.trim().toLowerCase()));
        return (
          <section aria-labelledby="members-h" className="grid gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <h2 id="members-h" className="mr-auto flex items-center gap-2 font-mono text-[0.72rem] font-medium tracking-[0.06em] text-ink uppercase"><span aria-hidden className="size-2 bg-blue" />Members · {seats ? seatsLabel(seats) : `${active} active · ${invited} invited`}</h2>
              <Button variant="primary" onClick={() => setInvite(true)}>Invite members <Plus strokeWidth={1.5} className="size-4" /></Button>
            </div>
            <div className="flex flex-wrap gap-3">
              <SearchInput kbd="" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 basis-60" />
              <Select aria-label="Filter by workspace role" value={role} onChange={(e) => setRole(e.target.value)} className="w-36">
                <option value="all">Role: all</option><option value="owner">Owner</option><option value="admin">Admin</option><option value="member">Member</option>
              </Select>
            </div>
            <div className="overflow-x-auto border border-line">
              <table className="w-full min-w-[960px] text-left">
                <thead className={cn(MONO, "border-b border-line bg-fill text-body")}>
                  <tr>{["Member", "Workspace role", "ECL role", "Leases role", "MFA", "Status"].map((h, i) => <th key={h} scope="col" className={cn("h-9 px-3 font-normal", i === 0 && "pl-4")}>{h}</th>)}<th scope="col" className="w-12"><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody>{shown.map((m) => <Row key={m.id} m={m} you={m.email === me} owner={isOwner} />)}</tbody>
              </table>
              {!shown.length && <p className="px-4 py-6 text-sm text-subtle">{members.length ? `No members match${q ? ` “${q}”` : " this role"}.` : "No members yet. Invite your team to get started."}</p>}
              <p className={cn(MONO, "border-t border-line py-2 text-center text-body")}>{seats ? `${seats.used} seat${seats.used === 1 ? "" : "s"} used${seats.limit != null ? ` of ${seats.limit}` : ""}` : `${active} active seat${active === 1 ? "" : "s"}`}</p>
            </div>
          </section>
        );
      }}</Gate>

      <WorkspaceSecurityLive />

      <InviteSheet open={invite} onOpenChange={setInvite} domains={sec.data?.policy.domains ?? []} />
    </div>
  );
}
