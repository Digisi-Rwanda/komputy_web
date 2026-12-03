"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, X } from "lucide-react";
import { Banner } from "@/components/blocks/dashboard/banner";
import {
  SettingsRow,
  SettingsSection,
} from "@/components/blocks/dashboard/settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSupportDecision, useUpdateSecurity, useWorkspaceSecurity } from "@/lib/workspace/workspace";
import type { WorkspaceSecurity as Sec } from "@/lib/workspace/types";

const DOMAIN_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const SUPPORT = [
  ["ask", "Ask an administrator every time (recommended)"],
  ["auto", "Allow automatically for up to 1 hour"],
  ["never", "Never allow"],
] as const;
const dur = (m: number) =>
  m >= 60 ? `${m / 60} hour${m > 60 ? "s" : ""}` : `${m} minutes`;

/** CA7 security policy + support access approvals (privacy promise visible, one click approve with full context). */
export function WorkspaceSecurity() {
  const q = useWorkspaceSecurity();
  const upd = useUpdateSecurity();
  const sup = useSupportDecision();
  const [draft, setDraft] = useState("");
  if (q.isPending) return <div className="flex flex-col gap-6"><Skeleton className="h-48 rounded-xl" /><Skeleton className="h-32 rounded-xl" /></div>;
  if (q.isError) return <Banner variant="error" title="Couldn't load security settings" description={q.error.message} />;
  const { policy: p, pending, sessions } = q.data;
  const withoutMfa = p.withoutMfa;
  const save = (patch: Partial<Omit<Sec["policy"], "withoutMfa">>, ok: string) =>
    upd.mutate(patch, { onSuccess: () => toast.success(ok), onError: (e) => toast.error(e.fields.domains ?? e.message) });
  const decide = (id: string, action: "approve" | "deny" | "end", ok: string) =>
    sup.mutate({ id, action }, { onSuccess: () => toast.success(ok), onError: (e) => toast.error(e.message) });
  const addDomain = () => {
    const d = draft.trim().toLowerCase().replace(/^@/, "");
    if (!DOMAIN_RE.test(d)) {
      toast.error("Enter a domain like example.com");
      return;
    }
    if (!p.domains.includes(d))
      save({ domains: [...p.domains, d] }, `@${d} allowed`);
    setDraft("");
  };
  const end = (id: string) => decide(id, "end", "Support session ended");
  const live = sessions.find((s) => s.live);

  return (
    <div className="flex flex-col gap-6">
      {live && (
        <Banner
          variant="info"
          title={`Komputy Support (${live.who}) has access until ${live.until}.`}
          description="Every action is logged."
          action={
            <Button
              variant="secondary"
              className="h-8 w-fit"
              text="End now"
              onClick={() => end(live.id)}
            />
          }
        />
      )}
      <SettingsSection
        title="Authentication"
        description="Applies to every member of this workspace."
      >
        <SettingsRow
          title="Require MFA for all members"
          htmlFor="sec-mfa"
          description={
            p.requireMfa
              ? withoutMfa
                ? `${withoutMfa} member${withoutMfa > 1 ? "s" : ""} will be asked to set up MFA before they can continue.`
                : "Everyone already uses MFA."
              : "Members choose whether to use MFA."
          }
        >
          <Switch
            id="sec-mfa"
            checked={p.requireMfa}
            fn={(v: boolean) =>
              save(
                { requireMfa: v },
                v ? "MFA required for all members" : "MFA no longer required",
              )
            }
          />
        </SettingsRow>
        <SettingsRow title="Session timeout" htmlFor="sec-timeout">
          <div className="w-full sm:w-48">
            <Select
              id="sec-timeout"
              value={String(p.timeoutHours)}
              onChange={(e) =>
                save(
                  { timeoutHours: Number(e.target.value) as 1 | 8 | 24 },
                  "Session timeout updated",
                )
              }
            >
              <option value="1">1 hour</option>
              <option value="8">8 hours</option>
              <option value="24">24 hours</option>
            </Select>
          </div>
        </SettingsRow>
        <SettingsRow
          title="Sign out idle sessions after 30 minutes"
          htmlFor="sec-idle"
        >
          <Switch
            id="sec-idle"
            checked={p.idleSignout}
            fn={(v: boolean) =>
              save(
                { idleSignout: v },
                v
                  ? "Idle sessions sign out after 30 minutes"
                  : "Idle sign out off",
              )
            }
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title="Allowed email domains"
        description="Invites to other domains are blocked."
      >
        <div className="flex flex-col gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {p.domains.map((d) => (
              <span
                key={d}
                className="border-border-subtle bg-bg-muted text-content-emphasis inline-flex h-7 items-center gap-1 rounded-md border pl-2.5 pr-1 text-sm"
              >
                {d}
                <button
                  type="button"
                  aria-label={`Remove ${d}`}
                  disabled={p.domains.length === 1}
                  onClick={() =>
                    save(
                      { domains: p.domains.filter((x) => x !== d) },
                      `@${d} removed`,
                    )
                  }
                  className="hover:bg-bg-emphasis inline-flex size-5 items-center justify-center rounded disabled:opacity-40"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="w-56">
              <Input
                aria-label="Add domain"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addDomain();
                  }
                }}
                placeholder="example.com"
                className="h-9"
              />
            </div>
            <Button
              variant="secondary"
              className="h-9 w-fit"
              text="Add domain"
              onClick={addDomain}
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Support access"
        description="Komputy staff can't see your runs, loans or leases. If you need help with your data, approve a time limited support session."
      >
        <div className="flex flex-col gap-5 py-4">
          <p className="text-content-emphasis flex items-center gap-2 text-sm">
            <ShieldCheck className="size-4 text-content-success" aria-hidden />
            Your data stays private by default.
          </p>
          <RadioGroup
            value={p.supportPolicy}
            onValueChange={(v) =>
              save(
                { supportPolicy: v as typeof p.supportPolicy },
                "Support access policy updated",
              )
            }
            aria-label="Support access policy"
          >
            {SUPPORT.map(([v, l]) => (
              <label
                key={v}
                className="text-content-default flex items-center gap-2 text-sm"
              >
                <RadioGroupItem value={v} />
                {l}
              </label>
            ))}
          </RadioGroup>
          {pending && p.supportPolicy !== "never" && (
            <div className="flex flex-col gap-3 rounded-lg border border-content-warning/30 bg-bg-warning/50 p-4">
              <p className="text-content-emphasis text-sm font-medium">
                {pending.who} requests access
              </p>
              <p className="text-content-subtle text-xs">
                Reason: &ldquo;{pending.reason}&rdquo; · Duration{" "}
                {dur(pending.minutes)} · Requested {pending.age}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  variant="secondary"
                  className="h-8 w-fit"
                  text="Deny"
                  disabled={sup.isPending}
                  onClick={() => decide(pending.id, "deny", "Support request denied · staff notified")}
                />
                <Button
                  className="h-8 w-fit"
                  text={`Approve ${dur(pending.minutes)} session`}
                  loading={sup.isPending}
                  onClick={() => decide(pending.id, "approve", `${dur(pending.minutes)} support session approved`)}
                />
              </div>
            </div>
          )}
          {p.supportPolicy === "never" && (
            <p className="text-content-subtle text-xs">
              Support can still answer questions, but can&apos;t open your
              workspace.
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <caption className="sr-only">Support sessions</caption>
              <thead>
                <tr className="text-content-subtle text-xs">
                  {["Staff", "When", "Status", "Actions logged", ""].map(
                    (h, i) => (
                      <th
                        key={i}
                        scope="col"
                        className="py-1.5 text-left font-medium"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {sessions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-content-subtle py-4 text-center"
                    >
                      No support sessions yet.
                    </td>
                  </tr>
                ) : (
                  sessions.map((s) => (
                    <tr key={s.id} className="border-border-subtle border-t">
                      <td className="text-content-emphasis py-2.5">{s.who}</td>
                      <td className="text-content-default font-mono text-xs">
                        {s.time}
                      </td>
                      <td>
                        {s.live ? (
                          <ToneBadge tone="info">Active</ToneBadge>
                        ) : (
                          <span className="text-content-subtle">
                            {s.status}
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums">{s.actions}</td>
                      <td className="text-right">
                        {s.live ? (
                          <Button
                            variant="secondary"
                            className="ml-auto h-8 w-fit"
                            text="End session"
                            onClick={() => end(s.id)}
                          />
                        ) : (
                          <Link
                            href={`/admin/audit-log?q=${encodeURIComponent(s.who)}`}
                            className="text-content-emphasis underline-offset-2 hover:underline"
                          >
                            View log
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}
