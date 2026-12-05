"use client";
import { useDeferredValue, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Download, Search, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { dateLabel, seatsLabel, toProfileInput, type CurrentWorkspaceDto, type ProfileInput } from "@/lib/app/adapters/admin";
import { useAudit, useCloseWorkspace, useCurrentWorkspace, useMembers, useMoreCapacity, usePlans, useProducts, useRequestExport, useSeats, useSetLogo, useTransferOwnership, useUpdateWorkspaceProfile, useVerifyAudit } from "@/lib/hooks/admin";
import { useStepUp } from "@/lib/auth/step-up";
import { useSession } from "@/lib/auth/session";
import { Button } from "@/components/app/atoms/Button";
import { Field, Input, SearchInput, Select, Textarea } from "@/components/app/atoms/Field";
import { Avatar, QuotaMeter } from "@/components/app/atoms/Misc";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { EmptyState } from "@/components/app/molecules/Cards";
import { Segmented } from "@/components/app/molecules/Controls";
import { ConfirmModal, Modal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { AdminHead, Gate, LINK, MONO, Panel, SettingRow, errText } from "./Section";

const CURRENCIES = ["RWF", "USD", "KES", "UGX", "TZS", "EUR"];
const FYE: [string, string][] = [["12-31", "31 Dec"], ["06-30", "30 Jun"], ["03-31", "31 Mar"]];
const COUNTRIES = ["Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi", "DR Congo", "Ethiopia", "Other"];
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const LOGO_MAX = 200_000; // server caps the base64 at 270k chars (~200 kB of bytes)

function Logo({ w }: { w: CurrentWorkspaceDto }) {
  const set = useSetLogo();
  const input = useRef<HTMLInputElement>(null);
  const pick = (f?: File) => {
    if (!f) return;
    if (!LOGO_TYPES.includes(f.type)) return toast("Use a PNG, JPEG or WebP image");
    if (f.size > LOGO_MAX) return toast("Keep the logo under 200 kB");
    const r = new FileReader();
    r.onload = () => set.mutate(String(r.result), { onSuccess: () => toast("Logo updated"), onError: (e) => toast(errText(e)) });
    r.readAsDataURL(f);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      {w.logo ? <img src={w.logo} alt="" className="size-10 border border-line object-contain" /> : <span aria-hidden className="grid size-10 place-items-center bg-tile text-white">{w.initial || w.name.trim()[0]?.toUpperCase() || "?"}</span>}
      <input ref={input} type="file" accept={LOGO_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ""))} />
      <Button size="sm" loading={set.isPending} onClick={() => input.current?.click()}>{w.logo ? "Replace" : "Upload"}</Button>
      {w.logo && <Button size="sm" variant="ghost" disabled={set.isPending} onClick={() => set.mutate(null, { onSuccess: () => toast("Logo removed"), onError: (e) => toast(errText(e)) })}>Remove</Button>}
      <span className="text-xs text-subtle">PNG, JPEG or WebP, square, under 200 kB</span>
    </div>
  );
}

function ProfileForm({ w }: { w: CurrentWorkspaceDto }) {
  const save = useUpdateWorkspaceProfile();
  const saved = toProfileInput(w);
  const [v, setV] = useState<ProfileInput>(saved);
  const [fields, setFields] = useState<Record<string, string>>({});
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const errs = { name: v.name.trim().length < 2 ? "Enter at least 2 characters" : v.name.length > 80 ? "Keep it under 80 characters" : fields.name ?? "", legalName: v.legalName.length > 120 ? "Keep it under 120 characters" : fields.legalName ?? "" };
  const bad = Object.values(errs).some(Boolean);
  const set = (k: keyof ProfileInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => (setV({ ...v, [k]: e.target.value }), setFields({}));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bad || !dirty) return;
    save.mutate({ ...v, name: v.name.trim(), legalName: v.legalName.trim() }, {
      onSuccess: () => toast("Workspace profile saved"),
      onError: (x) => (x.isValidation ? setFields(x.fields) : toast(errText(x))),
    });
  };
  return (
    <form noValidate onSubmit={submit}>
      <Panel id="ws-profile" title="Workspace profile" action={<span className={cn(MONO, "text-subtle")}>Created {dateLabel(w.createdAt)}</span>}>
        <SettingRow label="Logo"><Logo w={w} /></SettingRow>
        <SettingRow label="Workspace name" htmlFor="ws-name">
          <Field error={errs.name} className="max-w-md"><Input id="ws-name" value={v.name} onChange={set("name")} aria-invalid={!!errs.name || undefined} maxLength={90} required /></Field>
        </SettingRow>
        <SettingRow label="Legal name" htmlFor="ws-legal">
          <Field error={errs.legalName} hint="Shown on reports and exports." className="max-w-md"><Input id="ws-legal" value={v.legalName} onChange={set("legalName")} aria-invalid={!!errs.legalName || undefined} maxLength={130} /></Field>
        </SettingRow>
        <SettingRow label="Workspace URL"><p className="font-mono text-sm break-all text-body">app.komputy.com/{w.slug}</p></SettingRow>
        <SettingRow label="Reporting currency" htmlFor="ws-cur">
          <Field error={fields.currency} className="max-w-xs"><Select id="ws-cur" value={v.currency} onChange={set("currency")}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        </SettingRow>
        <SettingRow label="Country" htmlFor="ws-country"><Select id="ws-country" value={v.country} onChange={set("country")} className="max-w-xs">{[...new Set([v.country, ...COUNTRIES])].filter(Boolean).map((c) => <option key={c}>{c}</option>)}</Select></SettingRow>
        <SettingRow label="Financial year end" htmlFor="ws-fy"><Select id="ws-fy" value={v.fiscalYearEnd} onChange={set("fiscalYearEnd")} className="max-w-xs">{FYE.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</Select></SettingRow>
        <SettingRow label="Reporting cadence" htmlFor="ws-cad"><Select id="ws-cad" value={v.cadence} onChange={set("cadence")} className="max-w-xs"><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option></Select></SettingRow>
        <SettingRow label="Time zone"><p className="text-sm text-body">{w.timezone} · data in {w.region}</p></SettingRow>
        <div className="flex justify-end gap-2 border-t border-line px-4 py-3">
          <Button disabled={!dirty || save.isPending} onClick={() => (setV(saved), setFields({}))}>Discard</Button>
          <Button type="submit" variant="primary" loading={save.isPending} disabledReason={!dirty ? "No changes yet" : bad ? "Fix the highlighted fields" : undefined}>Save changes</Button>
        </div>
      </Panel>
    </form>
  );
}

export function AdminProfile() {
  const q = useCurrentWorkspace();
  return (
    <div className="grid gap-8">
      <AdminHead />
      {/* key: reset the form when the server copy changes (save, switch workspace) */}
      <Gate q={q}>{() => <ProfileForm key={JSON.stringify(toProfileInput(q.data!))} w={q.data!} />}</Gate>
    </div>
  );
}

const MORE: [string, string][] = [["plus20", "+20 runs this quarter"], ["plus50", "+50 runs this quarter"], ["suite", "Move to Suite (unlimited runs)"]];
function MoreCapacity({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const more = useMoreCapacity();
  const [option, setOption] = useState("plus20");
  const [note, setNote] = useState("");
  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Add capacity" description="Your account manager gets the request and confirms pricing by email. Nothing is charged here.">
      <form className="mt-4 grid gap-4" onSubmit={(e) => { e.preventDefault(); more.mutate({ option: option as "plus20", note: note.trim() || undefined }, { onSuccess: (r) => (onOpenChange(false), setNote(""), toast(`Request ${r.ref} sent to your account manager`)), onError: (x) => toast(errText(x)) }); }}>
        <Field id="more-opt" label="What do you need?"><Select id="more-opt" value={option} onChange={(e) => setOption(e.target.value)}>{MORE.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</Select></Field>
        <Field id="more-note" label="Note (optional)" hint="Seats, timing, anything else."><Textarea id="more-note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <div className="flex justify-end gap-2">
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" variant="primary" loading={more.isPending}>Send request</Button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminPlan() {
  const products = useProducts();
  const plans = usePlans();
  const ws = useCurrentWorkspace();
  const seats = useSeats().data;
  const [more, setMore] = useState(false);
  const am = ws.data?.accountManager;
  return (
    <div className="grid gap-8">
      <AdminHead />
      <Gate q={products}>{() => (
        <>
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <Panel id="plan-usage" title="Usage" action={seats && <span className={cn(MONO, "text-body")}>Seats · {seatsLabel(seats)}</span>}>
              <div className="grid gap-5 p-4">
                {products.data!.filter((p) => p.quota && p.quota.limit > 0).map((p) => (
                  <div key={p.service} className="grid gap-1">
                    <QuotaMeter label={`${p.name} · ${p.quota!.unit}`} used={p.quota!.used} total={p.quota!.limit} />
                  </div>
                ))}
                {!products.data!.some((p) => p.quota && p.quota.limit > 0) && <p className="text-sm text-subtle">No metered products on this workspace yet.</p>}
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
                <Button variant="primary" onClick={() => setMore(true)}>Add seats or runs</Button>
                {am && <Button href={`mailto:${am.email}`}>Talk to sales</Button>}
              </div>
            </Panel>
            <Panel id="plan-billing" title="Billing">
              <div className="grid gap-1 p-4 text-sm text-body">
                <p>Billing is handled by your account manager.</p>
                {am ? <><p className="mt-2 text-ink">{am.name}</p><a href={`mailto:${am.email}`} className="break-all text-blue hover:underline">{am.email}</a></> : <p className="mt-2 text-subtle">No account manager assigned yet.</p>}
              </div>
            </Panel>
          </div>
          <Panel id="plan-products" title="Products">
            <ul>
              {products.data!.map((p) => (
                <li key={p.service} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
                  <span className="min-w-0 flex-1 text-sm text-ink">{p.name}{p.trialEndsAt && <span className="ml-2 text-xs text-subtle">trial {p.state === "trial-expired" ? "ended" : "ends"} {dateLabel(p.trialEndsAt)}</span>}</span>
                  <StatusChip status={p.chip[0]}>{p.chip[1]}</StatusChip>
                  {p.state === "trial-expired" ? <Button size="sm" variant="primary" href={p.href}>Activate</Button> : <Link href={p.href} className={LINK}>Open</Link>}
                </li>
              ))}
            </ul>
          </Panel>
          {!!plans.data?.length && (
            <Panel id="plan-catalog" title="Plans">
              <ul className="grid md:grid-cols-3">
                {plans.data.map((p) => (
                  <li key={p.name} className={cn("grid content-start gap-2 border-b border-line p-4 md:border-r md:border-b-0 md:last:border-r-0", p.featured && "bg-wash")}>
                    <p className={cn(MONO, "text-body")}>{p.name}</p>
                    <p className="text-xl text-ink">{p.price} <span className="text-sm text-body">{p.unit}</span></p>
                    <p className="text-sm text-body">{p.detail}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      )}</Gate>
      <MoreCapacity open={more} onOpenChange={setMore} />
    </div>
  );
}

const SERVICES = ["All", "ECL", "Leases", "Workspace"] as const;
export function AdminAudit() {
  const [svc, setSvc] = useState<(typeof SERVICES)[number]>("All");
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q.trim());
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get("from") ?? "", to = params.get("to") ?? "";
  const setRange = (k: "from" | "to", v: string) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); router.replace(`?${p}`, { scroll: false }); };
  const filter = { service: svc === "All" ? undefined : svc, q: dq || undefined, from: from || undefined, to: to || undefined };
  const filtered = svc !== "All" || !!dq || !!from || !!to;
  const audit = useAudit(filter);
  const verify = useVerifyAudit();
  const csv = `/api/audit/export.csv?${new URLSearchParams(Object.entries(filter).filter(([, v]) => v) as [string, string][])}`;
  const rows = audit.data?.rows ?? [];
  const check = () => verify.mutate(undefined, {
    onSuccess: (r) => toast(r.ok ? "Audit chain verified: no gaps or edits" : `Audit chain broken at entry ${r.brokenAt}. Contact Komputy support.`),
    onError: (e) => toast(errText(e)),
  });
  return (
    <div className="grid gap-8">
      <AdminHead />
      <Panel id="audit" title={`Audit log${audit.data ? ` · ${audit.data.total}` : ""}`} action={<>
        <Link href="/activity" className={LINK}>Open activity</Link>
        <Button size="sm" loading={verify.isPending} onClick={check}><ShieldCheck strokeWidth={1.5} className="size-3.5" />Verify chain</Button>
        <Button size="sm" href={csv} disabledReason={!rows.length ? "Nothing to export" : undefined}><Download strokeWidth={1.5} className="size-3.5" />Export CSV</Button>
      </>}>
        <div className="flex flex-wrap gap-3 border-b border-line p-4">
          <Segmented size="sm" label="Service" value={svc} onChange={setSvc} items={SERVICES.map((s) => ({ value: s, label: s }))} />
          <SearchInput kbd="" placeholder="Search actor, action or object" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 basis-56" />
          <Input type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => setRange("from", e.target.value)} className="w-40" />
          <Input type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => setRange("to", e.target.value)} className="w-40" />
        </div>
        <Gate q={audit}>{() => rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className={cn(MONO, "border-b border-line bg-fill text-body")}><tr>{["Time", "Actor", "Action", "Object", "Service", "IP"].map((h) => <th key={h} scope="col" className="h-9 px-4 font-normal">{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-2.5 font-mono text-[0.75rem] whitespace-nowrap text-body tabular-nums">{e.ts}</td>
                    <td className="max-w-[14rem] px-4"><span className="flex min-w-0 items-center gap-2">{e.system ? <span className={cn(MONO, "text-subtle")}>System</span> : <><Avatar name={e.actor} size={24} tone="grey" /><span className="truncate" title={e.actor}>{e.actor}</span></>}</span></td>
                    <td className="px-4 text-ink">{e.action}</td>
                    <td className="max-w-[16rem] truncate px-4 font-mono text-[0.78rem]" title={e.object}>{e.object}</td>
                    <td className={cn(MONO, "px-4 text-body")}>{e.service}</td>
                    <td className="px-4 font-mono text-[0.75rem] text-subtle">{e.ip || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {audit.hasNextPage && <div className="flex justify-center border-t border-line p-3"><Button size="sm" loading={audit.isFetchingNextPage} onClick={() => audit.fetchNextPage()}>Load more</Button></div>}
          </div>
        ) : <EmptyState icon={Search} title={filtered ? "No events match" : "No events yet"} actions={filtered && <Button onClick={() => { setSvc("All"); setQ(""); router.replace("?", { scroll: false }); }}>Clear filters</Button>}>{filtered ? "Try another service, date range or search term." : "Changes to members, settings and runs show up here."}</EmptyState>}</Gate>
      </Panel>
    </div>
  );
}

export function AdminDanger() {
  const router = useRouter();
  const session = useSession();
  const stepUp = useStepUp();
  const members = useMembers();
  const ws = useCurrentWorkspace();
  const transfer = useTransferOwnership();
  const closeWs = useCloseWorkspace();
  const exp = useRequestExport();
  const [to, setTo] = useState("");
  const [del, setDel] = useState(false);
  const [typed, setTyped] = useState("");
  const name = ws.data?.name ?? session.workspace.name;
  const owner = session.data?.workspaceRole === "owner";
  const canUpdate = owner || session.data?.workspaceRole === "admin";
  const admins = (members.data ?? []).filter((m) => m.workspaceRole === "admin" && m.status === "active");
  const target = admins.find((a) => a.id === to);
  const closing = ws.data?.closeRequestedAt;
  const doTransfer = () => stepUp((token) => transfer.mutate({ membershipId: to, token }, { onSuccess: () => (setTo(""), toast(`${target?.name} is now the owner`)), onError: (e) => toast(errText(e)) }), `Confirm to make ${target?.name} the owner.`);
  const doClose = (close: boolean) => stepUp((token) => closeWs.mutate({ close, confirmName: close ? typed : undefined, token }, {
    onSuccess: (r) => { setDel(false); setTyped(""); toast(close ? `Closing scheduled. Data is deleted on ${dateLabel(r.purgeOn)}.` : "Closing cancelled"); router.refresh(); },
    onError: (e) => toast(errText(e)),
  }), close ? `Confirm to close ${name}.` : "Confirm to cancel closing.");
  return (
    <div className="grid gap-8">
      <AdminHead />
      {!owner && session.data && <p role="status" className="border border-line bg-fill px-4 py-3 text-sm text-body">Only the workspace owner can use these actions.</p>}
      <section aria-labelledby="danger-h" className="border border-bad/40 bg-white">
        <h2 id="danger-h" className="flex items-center gap-2 border-b border-bad/40 px-4 py-3 font-mono text-[0.72rem] font-medium tracking-[0.06em] text-bad uppercase"><span aria-hidden className="size-2 bg-bad" />Danger zone</h2>
        <SettingRow label="Transfer ownership" htmlFor="xfer">
          <div className="flex flex-wrap items-center gap-3">
            <Select id="xfer" value={to} disabled={!owner} onChange={(e) => setTo(e.target.value)} className="w-56"><option value="">{admins.length ? "Choose an admin…" : "No active admins yet"}</option>{admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
            <ConfirmModal title={`Make ${target?.name} the owner?`} description="You become an Admin. Only the new owner can transfer it back." confirmLabel="Transfer" onConfirm={doTransfer}
              trigger={<Button loading={transfer.isPending} disabledReason={!owner ? "Only the owner can transfer" : !target ? "Choose an admin first" : undefined}>Transfer</Button>} />
          </div>
        </SettingRow>
        <SettingRow label="Export all data">
          <div className="flex flex-wrap items-center gap-3 text-sm text-body">
            <Button loading={exp.isPending} disabledReason={!canUpdate ? "Only owners and admins can export" : undefined}
              onClick={() => stepUp((token) => exp.mutate(token, { onError: (e) => toast(errText(e)) }), `Confirm to export all data for ${name}.`)}>Request data export</Button>
            {exp.data ? <span role="status">We&apos;ll email <b className="break-all text-ink">{exp.data.email}</b> a download link.</span> : "Runs, files, journals and the audit log, as a ZIP."}
          </div>
        </SettingRow>
        <SettingRow label={closing ? "Workspace closing" : "Close workspace"}>
          {closing ? (
            <div className="flex flex-wrap items-center gap-3 text-sm text-body"><Button loading={closeWs.isPending} disabledReason={!owner ? "Only the owner can cancel" : undefined} onClick={() => doClose(false)}>Cancel closing</Button>Requested {dateLabel(closing)}. Data is deleted on {dateLabel(ws.data?.purgeOn)}.</div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-sm text-body"><Button variant="danger" disabledReason={!owner ? "Only the owner can close the workspace" : undefined} onClick={() => setDel(true)}>Close workspace</Button>Removes every run and file after 30 days. Signed-off reports stay in your downloads only.</div>
          )}
        </SettingRow>
      </section>
      <Modal open={del} onOpenChange={(o) => (setDel(o), setTyped(""))} title={`Close ${name}?`} description="Data is deleted after 30 days. Members lose access straight away.">
        <form className="mt-4 grid gap-4" onSubmit={(e) => { e.preventDefault(); if (typed === name) doClose(true); }}>
          <Field id="del-confirm" label={<>Type <b className="break-all text-ink">{name}</b> to confirm</>}><Input id="del-confirm" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDel(false)}>Cancel</Button>
            <Button type="submit" variant="danger" loading={closeWs.isPending} disabled={typed !== name}>Close workspace</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
