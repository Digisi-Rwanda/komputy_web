"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "@/components/app/platform/kit";
import { MiniAreaChart } from "@/components/app/platform/kit";
import { Avatar } from "@/components/app/platform/kit";
import { Button } from "@/components/app/platform/kit";
import { Select } from "@/components/app/platform/kit";
import { Textarea } from "@/components/app/platform/kit";
import { PageShell } from "@/components/app/platform/kit";
import { ToneBadge } from "@/components/app/platform/kit";
import {
  EntitlementSheet,
  type EntKind,
} from "@/components/app/platform/entitlement-sheet";
import {
  Empty,
  Failed,
  Field,
  Loading,
  Panel,
  ReasonModal,
  RowMenu,
  STAGE_TONE,
  STATE,
  SvcBadge,
  day,
} from "@/components/app/platform/shared";
import { Input } from "@/components/app/platform/kit";
import { ModalFooter, ModalHeader, ModalShell } from "@/components/app/platform/kit";
import { api } from "@/lib/api/client";
import { useSession } from "@/lib/auth/session";
import { useStepUp } from "@/lib/auth/step-up";
import {
  useAccountManager,
  useAddNote,
  useEndSupport,
  usePeople,
  usePurge,
  usePWorkspace,
  useRequestSupport,
  useResetMfa,
  useWorkspaceStatus,
  useIntakeAi,
  type Detail,
  type PSession,
} from "@/lib/platform/console";
import { TABS } from "@/components/app/platform/kit";
import { showCode } from "@/components/app/platform/kit";
import type { PWorkspace, ServiceState } from "@/types/domain";

const LABEL: Record<string, string> = {
  summary: "Summary",
  services: "Services",
  members: "Members",
  usage: "Usage",
  requests: "Requests",
  "support-access": "Support access",
  audit: "Audit",
};
const ACTIONS: [EntKind, string][] = [
  ["trial", "Grant trial"],
  ["extend", "Extend"],
  ["units", "Add units"],
  ["activate", "Activate"],
  ["suspend", "Suspend"],
  ["expire", "Expire"],
];
const allowed = (k: EntKind, st: ServiceState) =>
  k === "extend"
    ? st === "trial" || st === "trial-expired"
    : k === "trial"
      ? ["locked", "requested", "trial-expired", "expired"].includes(st)
      : k === "units"
        ? st === "active" || st === "trial"
        : k === "activate"
          ? st !== "active"
          : ["active", "trial"].includes(st);

/** PA3 workspace detail (7 tabs), PA4 drawers, PA9 staff side of support access. Metadata only, never client data. */
export function WorkspaceDetail({ id, tab }: { id: string; tab: string }) {
  const q = usePWorkspace(id);
  if (q.isPending || q.error)
    return (
      <PageShell title="Workspace" breadcrumbs={[{ name: "Workspaces", href: "/platform/workspaces" }, { name: "Workspace" }]}>
        {q.error ? <Failed error={q.error} /> : <Loading />}
      </PageShell>
    );
  return <Loaded id={id} tab={tab} detail={q.data} />;
}

function Loaded({ id, tab, detail }: { id: string; tab: string; detail: Detail }) {
  const ws = detail.workspace;
  const router = useRouter();
  const base = `/platform/workspaces/${id}`;
  const status = detail.tenant.status;
  const setStatus = useWorkspaceStatus(id);
  const isAdmin = useSession().staff === "admin";
  const [suspendOpen, setSuspendOpen] = useState(false);
  const setAi = useIntakeAi(id);
  const [aiOpen, setAiOpen] = useState(false);
  const aiOn = detail.intakeAi?.enabled ?? true;
  const [purgeOpen, setPurgeOpen] = useState(false);
  const suspended = status === "suspended";
  const copy = (v: string, msg: string) => {
    void navigator.clipboard?.writeText(v);
    toast.success(msg);
  };
  return (
    <PageShell
      title={
        <span className="flex flex-wrap items-center gap-3">
          {ws.name}
          <span className=" bg-fill px-1.5 py-0.5 font-mono text-xs font-normal text-subtle">
            {detail.tenant.slug.toUpperCase()}
          </span>
          <span className="flex flex-wrap gap-1.5">
            {ws.services.map(([s, st]) => (
              <SvcBadge key={s} svc={s} state={st} />
            ))}
          </span>
        </span>
      }
      breadcrumbs={[
        { name: "Workspaces", href: "/platform/workspaces" },
        { name: ws.name },
      ]}
      actions={
        <span className="flex items-center gap-2">
          <Button
            variant="secondary"
            className="w-fit"
            text="Open support request"
            onClick={() => router.push(`${base}/support-access`)}
          />
          <RowMenu
            label="More"
            items={[
              {
                label: "Copy workspace ID",
                onSelect: () => copy(ws.id, "Copied"),
              },
              {
                label: `Email owner (${ws.email})`,
                onSelect: () => copy(ws.email, "Owner email copied"),
              },
              {
                label: suspended ? "Reactivate workspace" : "Suspend workspace",
                danger: !suspended,
                disabled: status === "closing",
                onSelect: () => setSuspendOpen(true),
              },
              {
                label: aiOn ? "Turn off AI contract reading" : "Turn on AI contract reading",
                onSelect: () => setAiOpen(true),
              },
              ...(isAdmin ? [{ label: "Purge workspace", danger: true, onSelect: () => setPurgeOpen(true) }] : []),
            ]}
          />
        </span>
      }
      tabs={TABS.platformWorkspace.map((t) => ({
        name: LABEL[t],
        href: `${base}/${t}`,
      }))}
      activeTab={`${base}/${tab}`}
    >
      <ReasonModal
        open={suspendOpen}
        onOpenChange={setSuspendOpen}
        danger={!suspended}
        title={suspended ? `Reactivate ${ws.name}?` : `Suspend ${ws.name}?`}
        description={
          suspended
            ? "Members can sign in and work again. The owner is emailed."
            : "Every member is locked out until you reactivate. Data is kept. The owner is emailed."
        }
        confirmText={suspended ? "Reactivate" : "Suspend workspace"}
        onConfirm={(reason) =>
          setStatus.mutate(
            { suspend: !suspended, reason },
            {
              onSuccess: () => toast.success(`${ws.name} ${suspended ? "reactivated" : "suspended"} · logged`),
              onError: (e) => toast.error(e.message),
            },
          )
        }
      />
      <ReasonModal
        open={aiOpen}
        onOpenChange={setAiOpen}
        danger={aiOn}
        title={aiOn ? `Turn off AI contract reading for ${ws.name}?` : `Turn on AI contract reading for ${ws.name}?`}
        description={
          aiOn
            ? "Uploaded PDF, Word and image contracts will no longer be read by AI. Spreadsheet intake keeps working."
            : "Uploaded contracts are read by AI again."
        }
        confirmText={aiOn ? "Turn off" : "Turn on"}
        onConfirm={(reason) =>
          setAi.mutate(
            { enabled: !aiOn, reason },
            {
              onSuccess: () => toast.success(`AI contract reading ${aiOn ? "off" : "on"} for ${ws.name} · logged`),
              onError: (e) => toast.error(e.message),
            },
          )
        }
      />
      <PurgeModal open={purgeOpen} onOpenChange={setPurgeOpen} id={id} name={ws.name} slug={detail.tenant.slug} onDone={() => router.push("/platform/workspaces")} />
      {tab === "summary" && <Summary ws={ws} detail={detail} />}
      {tab === "services" && <Services ws={ws} />}
      {tab === "members" && <Members detail={detail} />}
      {tab === "usage" && <Usage ws={ws} detail={detail} />}
      {tab === "requests" && <Requests list={detail.requests} />}
      {tab === "support-access" && (
        <SupportAccess
          ws={ws}
          policy={detail.tenant.supportPolicy}
          sessions={detail.sessions}
        />
      )}
      {tab === "audit" && <Audit rows={detail.audit} />}
    </PageShell>
  );
}

/** Hard delete. The API wants the slug typed back, a reason, and a fresh step-up token. */
function PurgeModal({ open, onOpenChange, id, name, slug, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; id: string; name: string; slug: string; onDone: () => void }) {
  const [confirm, setConfirm] = useState("");
  const [reason, setReason] = useState("");
  const purge = usePurge(id);
  const stepUp = { run: useStepUp() };
  const ok = confirm === slug && reason.trim().length >= 3;
  const close = (o: boolean) => { if (!o) { setConfirm(""); setReason(""); } onOpenChange(o); };
  return (
    <>
      <ModalShell open={open} onOpenChange={close}>
        <ModalHeader title={`Purge ${name}?`} />
        <div className="flex flex-col gap-4 px-4 py-6 text-sm text-body sm:px-6">
          <p>Every member, file and record in this workspace is deleted permanently. This can&apos;t be undone.</p>
          <Field label={`Type ${slug} to confirm`}><Input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="font-mono" /></Field>
          <Field label="Reason (required, logged)"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} /></Field>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => close(false)} />
          <Button
            variant="danger"
            className="h-8 w-fit px-3"
            text="Purge workspace"
            disabled={!ok}
            disabledTooltip={ok ? undefined : "Type the slug and a reason"}
            onClick={() => {
              const b = { confirm, reason: reason.trim() };
              close(false);
              stepUp.run((token) =>
                purge.mutateAsync({ ...b, token }).then(
                  () => { toast.success(`${name} purged · logged`); onDone(); },
                  (e: Error) => toast.error(e.message),
                ),
              );
            }}
          />
        </ModalFooter>
      </ModalShell>
    </>
  );
}

function Summary({ ws, detail }: { ws: PWorkspace; detail: Detail }) {
  const [note, setNote] = useState("");
  const notes = detail.notes;
  const addNote = useAddNote(ws.id);
  const setAm = useAccountManager(ws.id);
  const AMS = usePeople().data?.staff ?? [];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Owner">
        <div className="flex items-center gap-3">
          <Avatar identifier={ws.email || ws.owner} className="size-9" />
          <span>
            <span className="block text-sm font-medium text-ink">
              {ws.owner}
            </span>
            <span className="block text-xs text-subtle">
              {ws.email || "Owner hasn't joined yet"}
            </span>
          </span>
        </div>
        <Field label="Account manager" className="w-60">
          <Select
            value={detail.tenant.accountManagerId ?? ""}
            disabled={setAm.isPending}
            onChange={(e) => {
              const label = e.target.selectedOptions[0].text;
              setAm.mutate(e.target.value || null, {
                onSuccess: () => toast.success(`Account manager: ${label}`),
                onError: (err) => toast.error(err.message),
              });
            }}
          >
            <option value="">Unassigned</option>
            {AMS.map(([sid, name]) => (
              <option key={sid} value={sid}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
        <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4">
          {[
            ["Country", ws.country || "Not set"],
            ["Plan", detail.tenant.plan],
            ["Last activity", ws.last],
            ["Created", day(detail.tenant.createdAt)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-subtle">{k}</dt>
              <dd className="text-sm font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel title="Internal notes">
        <p className="-mt-2 text-xs text-subtle">
          Staff only. Never shown to the client.
        </p>
        <Textarea
          aria-label="New internal note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={2000}
          rows={3}
        />
        <Button
          size="sm"
          variant="primary"
          className="w-fit"
          text="Save note"
          disabled={!note.trim()}
          loading={addNote.isPending}
          onClick={() =>
            addNote.mutate(note.trim(), {
              onSuccess: () => { setNote(""); toast.success("Note saved"); },
              onError: (e) => toast.error(e.message),
            })
          }
        />
        <ul className="flex flex-col gap-3 border-t border-line pt-3">
          {notes.map((n, i) => (
            <li key={i} className="text-sm text-body">
              {n.body}
              <span className="block text-xs text-subtle">{n.by}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function Services({ ws }: { ws: PWorkspace }) {
  const svcs = (["ECL", "Leases"] as const).map(
    (s) =>
      [
        s,
        (ws.services.find(([n]) => n === s)?.[1] ?? "locked") as ServiceState,
      ] as const,
  );
  return (
    <section className="flex flex-col gap-3">
      <ul className="divide-y divide-line rounded-[20px] bg-white border border-line-2 border border-line-2 border border-line-2">
        {svcs.map(([s, st]) => {
          const key = s === "ECL" ? "ecl" : "leases";
          const lim = ws.usage.find(
            ([u]) => u === (key === "ecl" ? "runs" : "leases"),
          );
          return (
            <li key={s} className="flex flex-col gap-3 px-5 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium text-ink">
                  {s === "ECL" ? "Expected Credit Loss" : "Lease Accounting"}
                </span>
                <ToneBadge tone={STATE[st][0]}>
                  {st === "locked" ? "Not enabled" : STATE[st][1]}
                </ToneBadge>
                {ws.trialEnds && st === "trial" && (
                  <span className="font-mono text-xs text-subtle">
                    ends {day(ws.trialEnds)}
                  </span>
                )}
                {lim && (
                  <span className="font-mono text-xs text-subtle">
                    limit {lim[2]} {lim[0]}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {ACTIONS.filter(([k]) => allowed(k, st)).map(([k, l]) => (
                  <EntitlementSheet
                    key={k}
                    kind={k}
                    ws={ws.name}
                    wsId={ws.id}
                    service={key}
                    label={l}
                    variant={
                      k === "suspend" || k === "expire"
                        ? "danger-outline"
                        : k === "activate"
                          ? "primary"
                          : "secondary"
                    }
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-subtle">
        Every change is logged and emailed to the workspace owner. Sales staff
        can propose; platform admins apply.
      </p>
    </section>
  );
}

function Members({ detail }: { detail: Detail }) {
  const [mfa, setMfa] = useState<{ id: string; name: string } | null>(null);
  const reset = useResetMfa();
  const stepUp = { run: useStepUp() };
  return (
    <>
      <div className="overflow-x-auto rounded-[20px] bg-white border border-line-2 border border-line-2 border border-line-2">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="sr-only">Members (metadata only)</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs font-medium text-subtle">
              {["Name", "Role", "MFA", "Last login", ""].map((h, i) => (
                <th key={i} scope="col" className="px-4 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {detail.members.map((m) => (
              <tr
                key={m.id}
                className="border-b border-line last:border-0"
              >
                <td className="px-4 py-3">
                  <span className="flex items-center gap-3">
                    <Avatar identifier={m.email} className="size-7" />
                    <span>
                      <span className="block font-medium text-ink">
                        {m.name}
                      </span>
                      <span className="block text-xs text-subtle">
                        {m.email}
                        {!m.verified && " · unverified"}
                      </span>
                    </span>
                  </span>
                </td>
                <td className="px-4 capitalize text-body">
                  {m.role}
                  {!m.active && " · disabled"}
                </td>
                <td className="px-4">
                  {m.mfa ? "On" : <ToneBadge tone="warning">Off</ToneBadge>}
                </td>
                <td className="px-4 text-subtle">{m.last}</td>
                <td className="px-4 text-right">
                  {m.mfa && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-auto w-fit"
                      text="Reset MFA"
                      onClick={() => setMfa({ id: m.id, name: m.name })}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ReasonModal
        open={mfa !== null}
        onOpenChange={(o) => !o && setMfa(null)}
        danger
        min={10}
        title={`Reset MFA for ${mfa?.name}?`}
        description="They'll set up a new authenticator at next sign in. All their sessions end now."
        label="Verification note (required, logged)"
        placeholder="Verified by video call, ticket SUP 882"
        confirmText="Reset MFA"
        onConfirm={(note) => {
          if (!mfa) return;
          const m = mfa;
          stepUp.run((token) =>
            reset.mutateAsync({ id: m.id, note, token }).then(
              () => toast.success(`MFA reset for ${m.name} · logged`),
              (e: Error) => toast.error(e.message),
            ),
          );
        }}
      />
    </>
  );
}

function Usage({ ws, detail }: { ws: PWorkspace; detail: Detail }) {
  const rows: [string, string][] = [
    ["Members", String(detail.members.length)],
    ["Members with MFA", String(detail.members.filter((m) => m.mfa).length)],
    ...ws.usage.map(
      ([u, , lim]) => [`${u} limit`, String(lim)] as [string, string],
    ),
    ["Last activity", ws.last],
    ...(detail.intakeAi ? [["AI contract reading", detail.intakeAi.enabled ? "On" : "Off"], ["AI contracts this month", `${detail.intakeAi.contracts} · $${detail.intakeAi.cost.toFixed(2)}`]] as [string, string][] : []),
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Counts" className="h-fit">
        <dl className="divide-y divide-line">
          {rows.map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between py-2 text-sm first:pt-0 last:pb-0"
            >
              <dt className="capitalize text-subtle">{k}</dt>
              <dd className="font-medium tabular-nums text-ink">
                {v}
              </dd>
            </div>
          ))}
        </dl>
        {ws.usage.map(([u, a, b]) => (
          <div key={u} className="flex flex-col gap-1">
            <span className="flex justify-between text-xs text-subtle">
              <span className="capitalize">{u} this period</span>
              <span className="tabular-nums">
                {a} / {b}
              </span>
            </span>
            <span className="h-1.5 overflow-hidden  bg-fill">
              <span
                className={
                  a / b >= 0.8
                    ? "block h-full  bg-s2-ink"
                    : "block h-full  bg-blue"
                }
                style={{ width: `${Math.min(100, (a / b) * 100)}%` }}
              />
            </span>
          </div>
        ))}
      </Panel>
      <Panel
        title="Runs per month"
        action={<span className="text-xs text-subtle">{detail.usageSeries.length ? `${detail.usageSeries[0].m} to ${detail.usageSeries.at(-1)!.m}` : ""}</span>}
        className="h-fit"
      >
        <div className="h-28 text-blue">
          <MiniAreaChart
            data={detail.usageSeries.map((r, i) => ({
              date: new Date(new Date().getFullYear(), new Date().getMonth() - detail.usageSeries.length + 1 + i, 1),
              value: r.runs,
            }))}
            showEndDot
          />
        </div>
        <p className="text-xs text-subtle">
          Staff only ever see counts, never client figures.
        </p>
      </Panel>
    </div>
  );
}

function Requests({ list }: { list: Detail["requests"] }) {
  if (!list.length) return <Empty>No requests from this workspace.</Empty>;
  return (
    <ul className="divide-y divide-line rounded-[20px] bg-white border border-line-2 border border-line-2 border border-line-2">
      {list.map((l) => (
        <li
          key={l.id}
          className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
        >
          <span className="font-mono text-xs text-subtle">
            {showCode(l.code ?? l.id)}
          </span>
          <span className="flex-1 text-ink">
            {l.type} · {l.services.join(", ")}
            {l.size && ` · ${l.size}`}
          </span>
          <ToneBadge tone={STAGE_TONE(l.stage)}>
            {l.stage[0].toUpperCase() + l.stage.slice(1)}
          </ToneBadge>
          <span className="text-xs text-subtle">{l.age}</span>
        </li>
      ))}
    </ul>
  );
}

function Audit({ rows }: { rows: Detail["audit"] }) {
  if (!rows.length)
    return <Empty>No platform actions on this workspace yet.</Empty>;
  return (
    <ul className="divide-y divide-line rounded-[20px] bg-white border border-line-2 border border-line-2 border border-line-2">
      {rows.map((a, i) => (
        <li
          key={i}
          className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
        >
          <span className="w-20 font-mono text-xs text-subtle">
            {day(a.at)}
          </span>
          <span className="font-medium text-ink">{a.actor}</span>
          <span className="flex-1 text-body">
            {a.action}
            {a.detail && ` · ${a.detail}`}
          </span>
          {a.reason && (
            <span className="text-xs text-subtle">
              &ldquo;{a.reason}&rdquo;
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** PA9 staff side: request (max 2 h), waiting for the client, active with countdown, enter, end. */
function SupportAccess({
  ws,
  policy,
  sessions: all,
}: {
  ws: PWorkspace;
  policy: string;
  sessions: PSession[];
}) {
  const me = useSession().user.id;
  const sessions = all.filter((s) => s.staffId === me);
  const request = useRequestSupport(ws.id);
  const endMine = useEndSupport(ws.id);
  const [reason, setReason] = useState("");
  const [minutes, setMinutes] = useState<30 | 60 | 120>(120);
  const open = sessions.find(
    (s) => s.status === "requested" || s.status === "active",
  );
  const live = open?.status === "active" && open.endsAt ? open : null;
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!live) return;
    const tick = () =>
      setLeft(
        Math.max(0, Math.floor((Date.parse(live.endsAt!) - Date.now()) / 1000)),
      );
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [live]);
  const end = (msg: string) =>
    endMine.mutate(undefined, { onSuccess: () => toast.success(msg), onError: (e) => toast.error(e.message) });
  const enter = () =>
    api.post<{ next: string }>(`/api/auth/support-sessions/${live!.id}/enter`).then(
      (r) => window.location.assign(r.next),
      (e: Error) => toast.error(e.message),
    );
  const fmt = (s: number) =>
    `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;
  const never = policy === "never";
  return (
    <div className="flex flex-col gap-4">
      {live && (
        <div className="flex flex-wrap items-center gap-3  border border-content-info/20 bg-wash px-4 py-3 text-sm text-blue">
          <span className="flex flex-1 flex-wrap items-center gap-2">
            Support session · {ws.name} ·{" "}
            <span className="font-mono">{fmt(left)}</span> left · View only ·
            All actions are logged{" "}
            <span className=" bg-blue px-1.5 py-0.5 font-mono text-xs text-pure-white">
              STAFF VIEW
            </span>
          </span>
          <Button size="sm" variant="primary" className="w-fit" text="Open workspace" onClick={enter} />
          <Button
            size="sm"
            variant="secondary"
            className="w-fit"
            text="End session"
            loading={endMine.isPending}
            onClick={() => end("Session ended · logged")}
          />
        </div>
      )}
      <Panel title="Request support access" className="max-w-2xl">
        <p className="-mt-2 text-sm text-subtle">
          {never
            ? "This workspace doesn't allow support access."
            : policy === "auto"
              ? "This workspace allows sessions of up to 1 hour automatically; longer ones need an administrator."
              : "A workspace administrator must approve. Sessions are view only, time limited and fully logged."}
        </p>
        {open?.status === "requested" ? (
          <div className="flex flex-wrap items-center gap-3">
            <ToneBadge tone="info">Waiting for client approval</ToneBadge>
            <span className="text-xs text-subtle">
              &ldquo;{open.reason}&rdquo; · {open.minutes} min
            </span>
            <Button
              size="sm"
              variant="outline"
              className="w-fit"
              text="Cancel request"
              onClick={() => end("Request cancelled")}
            />
          </div>
        ) : live ? (
          <p className="text-sm text-body">
            Session active: &ldquo;{live.reason}&rdquo;.
          </p>
        ) : (
          <>
            <Field label="Reason (shown to the client)">
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={300}
                rows={3}
                disabled={never}
              />
            </Field>
            <Field label="Duration (max 2 h)" className="w-40">
              <Select
                value={String(minutes)}
                onChange={(e) => setMinutes(Number(e.target.value) as 30 | 60 | 120)}
                disabled={never}
              >
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
              </Select>
            </Field>
            <Button
              variant="primary"
              className="w-fit"
              text="Request access"
              disabled={never || reason.trim().length < 10}
              disabledTooltip={
                !never && reason.trim().length < 10
                  ? "Give a specific reason (min 10 characters)"
                  : undefined
              }
              loading={request.isPending}
              onClick={() =>
                request.mutate(
                  { reason: reason.trim(), minutes },
                  {
                    onSuccess: (r) => {
                      setReason("");
                      toast.success(r.status === "active" ? "Session approved automatically" : "Request sent to the workspace administrators");
                    },
                    onError: (e) => toast.error(e.message),
                  },
                )
              }
            />
          </>
        )}
        {sessions
          .filter(
            (s) =>
              s.status === "ended" ||
              s.status === "denied" ||
              s.status === "cancelled",
          )
          .slice(0, 3)
          .map((s) => (
            <p key={s.id} className="text-xs text-subtle">
              Earlier: {s.status} · &ldquo;{s.reason}&rdquo;
            </p>
          ))}
      </Panel>
    </div>
  );
}
