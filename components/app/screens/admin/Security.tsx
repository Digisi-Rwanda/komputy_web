"use client";
import { useState } from "react";
import { Clock, Globe, KeyRound, ShieldCheck, TimerOff, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { MemberDto, SecurityDto } from "@/lib/app/adapters/admin";
import { useMembers, useRemindMfa, useUpdateSecurity, useWorkspaceSecurity } from "@/lib/hooks/admin";
import { Button } from "@/components/app/atoms/Button";
import { Input, Select, Switch } from "@/components/app/atoms/Field";
import { toast } from "@/components/app/molecules/Toast";
import { AdminHead, Gate, MONO, Panel, SettingRow, errText } from "./Section";

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** Workspace security block: shown under Members and alone on /admin/security. Every control saves on change. */
export function WorkspaceSecurity({ policy, members }: { policy: SecurityDto["policy"]; members: MemberDto[] }) {
  const save = useUpdateSecurity();
  const remind = useRemindMfa();
  const [domain, setDomain] = useState("");
  const [err, setErr] = useState("");
  const noMfa = members.filter((m) => m.status === "active" && !m.mfa);
  const patch = (b: Parameters<typeof save.mutate>[0], ok: string) => save.mutate(b, { onSuccess: () => toast(ok), onError: (e) => toast(errText(e)) });
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const d = domain.trim().toLowerCase().replace(/^@/, "");
    if (!DOMAIN.test(d)) return setErr("Enter a domain like kivubank.rw");
    if (policy.domains.includes(d)) return setErr(`${d} is already allowed`);
    save.mutate({ domains: [...policy.domains, d] }, { onSuccess: () => (setDomain(""), setErr(""), toast(`${d} allowed`)), onError: (x) => setErr(errText(x)) });
  };
  return (
    <Panel id="ws-sec" title="Security">
      <SettingRow label="Require two-step verification" icon={ShieldCheck}>
        <div className="grid gap-3">
          <span className="flex items-center gap-3 text-sm text-body"><Switch label="Require two-step verification" checked={policy.requireMfa} disabled={save.isPending} onChange={(v) => patch({ requireMfa: v }, v ? "Two-step now required" : "Two-step no longer required")} />Needed to sign off runs and post journals.</span>
          {noMfa.length > 0 && (
            <div role="status" className="flex flex-wrap items-center gap-3 border border-s2/30 bg-s2-wash px-3 py-2 text-sm text-ink">
              <TriangleAlert aria-hidden strokeWidth={1.5} className="size-4 text-s2" />
              <span className="min-w-0 flex-1 break-words">{noMfa.length} member{noMfa.length === 1 ? " doesn't" : "s don't"} have it yet: {noMfa.slice(0, 5).map((m) => m.name).join(", ")}{noMfa.length > 5 ? ` and ${noMfa.length - 5} more` : ""}.</span>
              <Button size="sm" loading={remind.isPending} onClick={() => remind.mutate(noMfa.map((m) => m.id), { onSuccess: (r) => toast(`Reminder sent to ${r.sent} member${r.sent === 1 ? "" : "s"}`), onError: (e) => toast(errText(e)) })}>Remind {noMfa.length} without MFA</Button>
            </div>
          )}
        </div>
      </SettingRow>
      <SettingRow label="Single sign-on (SSO)" icon={KeyRound}>
        <div className="flex flex-wrap items-center gap-3 text-sm text-body">
          <span className="border border-line-2 px-2.5 py-1 text-ink">SAML / OIDC</span>
          <span className={cn(MONO, "border border-line-blue bg-wash px-2 py-1 text-blue")}>Enterprise</span>
          <span className="flex-1">Available on the Enterprise plan.</span>
          <Button size="sm" href="/admin/plan">Talk to sales ↗</Button>
        </div>
      </SettingRow>
      <SettingRow label="Session length" htmlFor="sess" icon={Clock}>
        <div className="flex flex-wrap items-center gap-3 text-sm text-body">
          <Select id="sess" value={String(policy.timeoutHours)} disabled={save.isPending} onChange={(e) => patch({ timeoutHours: Number(e.target.value) }, `Sessions now end after ${e.target.value} hour${e.target.value === "1" ? "" : "s"}`)} className="w-36">{["1", "8", "24"].map((h) => <option key={h} value={h}>{h} hour{h === "1" ? "" : "s"}</option>)}</Select>
          Members sign in again this long after they last signed in.
        </div>
      </SettingRow>
      <SettingRow label="Idle sign-out" icon={TimerOff}>
        <span className="flex items-center gap-3 text-sm text-body"><Switch label="Idle sign-out" checked={policy.idleSignout} disabled={save.isPending} onChange={(v) => patch({ idleSignout: v }, v ? "Idle members are now signed out after 30 minutes" : "Idle sign-out is off")} />Sign members out after 30 minutes without activity, with a warning first.</span>
      </SettingRow>
      <SettingRow label="Allowed email domains" icon={Globe}>
        <form className="grid gap-1.5" onSubmit={add} noValidate>
          <div className="flex flex-wrap items-center gap-2">
            {policy.domains.map((d) => (
              <span key={d} className="inline-flex h-8 max-w-full items-center gap-1 border border-line-2 pl-2.5 text-sm text-ink"><span className="truncate">{d}</span>
                <button type="button" aria-label={`Remove ${d}`} disabled={policy.domains.length === 1 || save.isPending} title={policy.domains.length === 1 ? "Keep at least one domain" : undefined} onClick={() => patch({ domains: policy.domains.filter((x) => x !== d) }, `${d} removed`)} className="grid size-8 place-items-center text-body hover:text-ink disabled:text-line-2 focus-visible:outline-2 focus-visible:outline-blue"><X strokeWidth={1.5} className="size-3.5" /></button>
              </span>
            ))}
            <Input aria-label="New domain" aria-invalid={!!err || undefined} aria-describedby="dom-err" placeholder="example.rw" value={domain} onChange={(e) => (setDomain(e.target.value), setErr(""))} className="w-36" />
            <Button type="submit" loading={save.isPending} disabled={!domain.trim()}>Add domain</Button>
          </div>
          <p id="dom-err" role={err ? "alert" : undefined} className="text-xs text-bad empty:hidden">{err}</p>
        </form>
      </SettingRow>
    </Panel>
  );
}

/** Security block with its own queries (used under Members too). */
export function WorkspaceSecurityLive() {
  const sec = useWorkspaceSecurity();
  const members = useMembers();
  return <Gate q={sec}>{() => <WorkspaceSecurity policy={sec.data!.policy} members={members.data ?? []} />}</Gate>;
}

export function AdminSecurity() {
  return (
    <div className="grid gap-8">
      <AdminHead />
      <WorkspaceSecurityLive />
      <Panel id="ws-pw" title="Password policy">
        <SettingRow label="Minimum length"><p className="text-sm text-body">12 characters, not used before, not the member&apos;s email. <span className={cn(MONO, "text-subtle")}>Fixed on your plan</span></p></SettingRow>
        <SettingRow label="Sign-in attempts"><p className="text-sm text-body">Locked for 15 minutes after 5 failed attempts.</p></SettingRow>
      </Panel>
    </div>
  );
}
