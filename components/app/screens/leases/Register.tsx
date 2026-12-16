"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Download, MoreVertical, Plus, SearchX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, Input, SearchInput, Select, Switch } from "@/components/app/atoms/Field";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { BulkBar, EmptyState } from "@/components/app/molecules/Cards";
import { DensityToggle, Pagination, type Density } from "@/components/app/molecules/Controls";
import { ConfirmModal, Menu, Popover } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { registerCsv, type RegisterView, type ScheduleDto } from "@/lib/app/adapters/leases";
import { api } from "@/lib/api/client";
import { errText, fetchRegister, reviewersOf, useBulkSubmit, useDeleteView, useDiscardDraft, useLeasesSetup, useRegister, useSaveView, useSavedViews } from "@/lib/hooks/leases";
import { Failed, Loading, NUM, SectionTitle, TH, fmt, leaseHref } from "./parts";

export type View = "all" | "drafts" | "pending" | "expiring" | "active";
const VIEWS: { value: View; api: RegisterView; label: string }[] = [
  { value: "all", api: "all", label: "All leases" },
  { value: "active", api: "active", label: "Active" },
  { value: "drafts", api: "drafts", label: "Drafts" },
  { value: "pending", api: "submitted", label: "Waiting for approval" },
  { value: "expiring", api: "expiring", label: "Expiring" },
];
const STATUSES = [["approved", "Approved"], ["modified", "Modified"], ["expiring", "Expiring"], ["submitted", "Pending"], ["draft", "Draft"], ["terminated", "Terminated"]] as const;
const CLASSES = [["property", "Property"], ["vehicles", "Vehicles"], ["equipment", "Equipment"], ["it", "IT equipment"], ["land", "Land"]] as const;
const PAGE = 25;

const download = (name: string, text: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};
/** Monthly schedule of one lease as CSV, straight from the engine's decimal strings. */
export async function downloadSchedule(id: string, code: string) {
  const s = await api.get<ScheduleDto | null>(`/api/leases/register/${id}/schedule`);
  if (!s?.monthly.length) return toast(`${code} has no calculated schedule yet`);
  const cols = ["month", "liabOpening", "interest", "payments", "liabClosing", "depreciation", ...(s.monthly.some((r) => r.impairment != null) ? ["impairment" as const] : []), "rouClosing"] as const;
  download(`${code}-schedule.csv`, [cols.join(","), ...s.monthly.map((r) => cols.map((c) => r[c]).join(","))].join("\n"));
}

/** The lease list, shown on the Leases page under the summary. */
export function LeaseRegister({ view: initialView }: { view: View }) {
  const router = useRouter();
  const [view, setView] = useState<View>(initialView);
  const [savedViewId, setSavedViewId] = useState<string>();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [cls, setCls] = useState("");
  const [density, setDensity] = useState<Density>("comfortable");
  const [sel, setSel] = useState<Record<string, number>>({}); // id → rev
  const [approver, setApprover] = useState("");
  const [page, setPage] = useState(1);
  const [viewName, setViewName] = useState("");
  const [share, setShare] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string[] | null>(null);
  const [exporting, setExporting] = useState(false);

  const f = { view: VIEWS.find((v) => v.value === view)!.api, q: q.trim() || undefined, status: status || undefined, assetClass: cls || undefined, savedViewId, page, pageSize: PAGE };
  const reg = useRegister(f);
  const views = useSavedViews().data ?? [];
  const setup = useLeasesSetup().data;
  const approvers = reviewersOf(setup);
  const saveView = useSaveView(), delView = useDeleteView(), bulk = useBulkSubmit(), discard = useDiscardDraft();

  if (reg.isLoading) return <Loading />;
  if (!reg.data) return <Failed error={reg.error} retry={() => reg.refetch()} />;
  const d = reg.data, rows = d.leases;
  const pad = density === "compact" ? "py-1.5" : "py-2.5";
  const td = cn("border-t border-line px-3 whitespace-nowrap", pad);
  const ids = Object.keys(sel);
  const toggle = (id: string, rev: number) => setSel((s) => { const n = { ...s }; if (id in n) delete n[id]; else n[id] = rev; return n; });
  const filtered = !!(q || status || cls || savedViewId);
  const reset = () => { setQ(""); setStatus(""); setCls(""); setView("all"); setSavedViewId(undefined); setPage(1); };
  const pick = (v: View) => { setView(v); setSavedViewId(undefined); setPage(1); setSel({}); };
  const approverId = approver || approvers[0]?.id || "";

  const exportCsv = async () => {
    setExporting(true);
    try { download(`lease-register-${new Date().toISOString().slice(0, 10)}.csv`, registerCsv((await fetchRegister(f)).items)); }
    catch (e) { toast(errText(e)); }
    finally { setExporting(false); }
  };
  const submit = () =>
    bulk.mutate({ items: ids.map((id) => ({ id, rev: sel[id] })), approverId }, {
      onSuccess: (r) => {
        const who = approvers.find((p) => p.id === approverId)?.name ?? "the approver";
        toast(r.failed.length ? `${r.submitted.length} sent to ${who} · ${r.failed.length} failed: ${r.failed[0].message}` : `${r.submitted.length} draft${r.submitted.length === 1 ? "" : "s"} sent to ${who}`, 5000);
        setSel({});
      },
      onError: (e) => toast(errText(e)),
    });
  const removeDrafts = async (list: string[]) => {
    const res = await Promise.allSettled(list.map((id) => discard.mutateAsync(id)));
    const bad = res.filter((r) => r.status === "rejected").length;
    toast(bad ? `${list.length - bad} deleted · ${bad} couldn’t be deleted` : `${list.length} draft${list.length === 1 ? "" : "s"} deleted`);
    setSel({});
  };

  const noLeases = !d.counts.all && !filtered && view === "all";
  if (noLeases)
    return (
      <EmptyState icon={Building2} title="No leases yet" className="mt-6" actions={<Button variant="primary" href="/leases/add">Add leases <Plus aria-hidden className="size-3.5" /></Button>}>
        Drop your signed contracts or a spreadsheet of leases, or enter one by hand. We do the IFRS 16 accounting; each lease is approved before it reaches month-end.
      </EmptyState>
    );

  const countOf = (v: (typeof VIEWS)[number]) => d.counts[v.api] ?? 0;
  return (
    <section aria-labelledby="lease-list" className="mt-6 pb-24">
      <SectionTitle id="lease-list">All leases · {d.counts.active ?? 0} active of {d.counts.all ?? 0}</SectionTitle>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Views" className="flex flex-wrap gap-2">
          {VIEWS.map((v) => {
            const on = v.value === view && !savedViewId;
            return (
              <button key={v.value} type="button" role="radio" aria-checked={on} onClick={() => pick(v.value)}
                className={cn("h-9 border px-3 font-mono text-[0.72rem] tracking-[0.05em] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue", on ? "border-blue bg-blue text-white" : "border-line-2 bg-white text-ink hover:border-ink")}>
                {v.label} <span className="ml-1 tabular-nums opacity-80">{countOf(v)}</span>
              </button>
            );
          })}
          {views.map((v) => (
            <span key={v.id} className={cn("flex h-9 items-center border font-mono text-[0.72rem] tracking-[0.05em] uppercase", savedViewId === v.id ? "border-blue bg-blue text-white" : "border-line-2 bg-white text-ink")}>
              <button type="button" role="radio" aria-checked={savedViewId === v.id} onClick={() => { setSavedViewId(v.id); setPage(1); setSel({}); }} className="h-full max-w-48 truncate px-3 focus-visible:outline-2 focus-visible:outline-blue">{v.name}{v.shared && " · shared"}</button>
              {v.mine && <button type="button" aria-label={`Delete view ${v.name}`} onClick={() => delView.mutate(v.id, { onSuccess: () => { if (savedViewId === v.id) setSavedViewId(undefined); toast(`View “${v.name}” deleted`); }, onError: (e) => toast(errText(e)) })} className="grid h-full w-7 place-items-center border-l border-current/20 hover:opacity-70"><X aria-hidden className="size-3" /></button>}
            </span>
          ))}
        </div>
        <Popover align="start" trigger={<Button variant="secondary" className="border-dashed border-blue text-blue"><Plus aria-hidden className="size-3.5" />Save view</Button>}>
          <form className="grid w-64 gap-3 p-3" onSubmit={(e) => {
            e.preventDefault();
            const query = new URLSearchParams(Object.entries({ view: f.view, q: f.q, status: f.status, assetClass: f.assetClass }).filter(([, v]) => v) as [string, string][]).toString();
            saveView.mutate({ name: viewName.trim(), query, shared: share }, { onSuccess: (r) => { toast(`View “${viewName.trim()}” saved${share ? " and shared" : ""}`); setSavedViewId(r.id); setViewName(""); }, onError: (e) => toast(errText(e)) });
          }}>
            <label className="grid gap-1 font-ui text-sm">View name<Input required maxLength={120} value={viewName} onChange={(e) => setViewName(e.target.value)} placeholder="e.g. Branches only" /></label>
            <div><span className="flex items-center justify-between font-ui text-sm">Share with workspace<Switch checked={share} onChange={setShare} label="Share with workspace" /></span><p className="mt-1 font-ui text-xs text-subtle">Saves the current view, search and filters</p></div>
            <Button type="submit" variant="primary" loading={saveView.isPending} disabled={!viewName.trim()} className="justify-center">Save view</Button>
          </form>
        </Popover>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SearchInput aria-label="Search leases" placeholder="Search code, name or landlord…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="w-full sm:w-72" />
        <Select aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-40"><option value="">Any status</option>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        <Select aria-label="Class" value={cls} onChange={(e) => { setCls(e.target.value); setPage(1); }} className="w-40"><option value="">Any class</option>{CLASSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        {filtered && <Button variant="ghost" size="sm" onClick={reset}>Clear filters</Button>}
        <span className="ml-auto" />
        <DensityToggle value={density} onChange={setDensity} />
        <Button onClick={exportCsv} loading={exporting} disabled={!d.total}>Export <Download aria-hidden className="size-3.5" /></Button>
      </div>

      <div className={cn("mt-3 overflow-x-auto border border-line bg-white", reg.isPlaceholderData && "opacity-60")}>
        <table className="w-full min-w-[1080px] font-ui text-sm">
          <caption className="sr-only">Lease register, {d.total} leases</caption>
          <thead>
            <tr>
              <th className={cn(TH, "w-10")}><Checkbox aria-label="Select all drafts on this page" checked={rows.some((r) => r.status === "draft") && rows.filter((r) => r.status === "draft").every((r) => r.id in sel)} onChange={(e) => setSel(e.currentTarget.checked ? Object.fromEntries(rows.filter((r) => r.status === "draft").map((r) => [r.id, r.rev])) : {})} /></th>
              <th className={TH}>Code</th><th className={TH}>Name</th><th className={TH}>Landlord</th><th className={TH}>Class</th><th className={TH}>Start</th><th className={TH}>End</th>
              <th className={cn(TH, "text-right")}>Liability</th><th className={cn(TH, "text-right")}>Right-of-use</th><th className={TH}>Status</th><th className={TH}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => {
              const on = l.id in sel, canSel = l.status === "draft";
              return (
                <tr key={l.id} className={cn(on && "bg-wash")}>
                  <td className={td}><Checkbox aria-label={`Select ${l.code}`} checked={on} disabled={!canSel} title={canSel ? undefined : "Only drafts can be bulk-submitted"} onChange={() => toggle(l.id, l.rev)} /></td>
                  <td className={td}><Link href={leaseHref(l.id)} className="font-mono text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue">{l.code}</Link></td>
                  <td className={cn(td, "max-w-64 truncate")} title={l.name}>{l.name}</td><td className={cn(td, "max-w-52 truncate")} title={l.counterparty}>{l.counterparty}</td><td className={td}>{l.cls}</td><td className={td}>{l.start}</td><td className={td}>{l.end}</td>
                  <td className={cn(td, NUM)}>{l.fx && <span className="mr-1 text-xs text-subtle">{l.fx.currency}</span>}{fmt(l.liability)}{l.fx && l.liability != null && <span className="block text-xs text-subtle">{l.fx.liability != null ? `≈ ${fmt(l.fx.liability)} ${d.currency}` : "No closing rate yet"}</span>}</td>
                  <td className={cn(td, NUM)}>{l.fx && <span className="mr-1 text-xs text-subtle">{l.fx.currency}</span>}{fmt(l.rou)}{l.fx && l.rou != null && l.fx.rou != null && <span className="block text-xs text-subtle">≈ {fmt(l.fx.rou)} {d.currency}</span>}</td>
                  <td className={td}><StatusChip status={l.status} /></td>
                  <td className={td}>
                    <Menu trigger={<button type="button" aria-label={`Actions for ${l.code}`} className="grid size-8 place-items-center hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue"><MoreVertical aria-hidden className="size-4" /></button>}
                      items={[
                        { label: l.status === "draft" ? "Continue draft" : "Open", onSelect: () => router.push(l.status === "draft" ? `/leases/new?id=${l.id}` : leaseHref(l.id)) },
                        { label: "Download schedule", disabled: !l.active, onSelect: () => void downloadSchedule(l.id, l.code).catch((e) => toast(errText(e))) },
                        "separator",
                        l.status === "draft"
                          ? { label: "Delete draft", danger: true, onSelect: () => setConfirmDelete([l.id]) }
                          : { label: "Terminate", danger: true, disabled: !l.active, onSelect: () => router.push(`${leaseHref(l.id)}?event=termination`) },
                      ]} />
                  </td>
                </tr>
              );
            })}
          </tbody>
          {rows.length > 0 && (
            <tfoot><tr className="font-medium">
              <td className={td} /><td className={cn(td, "font-mono uppercase")} colSpan={6}>{d.total} lease{d.total === 1 ? "" : "s"} · total liability{rows.some((l) => l.fx) && d.currency && <span className="ml-1 normal-case font-ui text-xs font-normal text-subtle">(in {d.currency}, other currencies at the latest closing rate)</span>}
                {rows.some((l) => !l.onBooks && l.liability) && <span className="block normal-case font-ui text-xs font-normal text-subtle">Leases waiting for their first approval are not on the books yet, so they are left out</span>}
                {d.untranslated.length > 0 && <span className="block normal-case font-ui text-xs font-normal text-s2-ink">Leaves out leases in {d.untranslated.join(", ")}: add a closing rate in Settings under exchange rates</span>}</td>
              <td className={cn(td, NUM)}>{fmt(d.totalLiability)}</td><td className={td} colSpan={3} />
            </tr></tfoot>
          )}
        </table>
        {!rows.length && <EmptyState icon={SearchX} title="No leases match" className="border-0" actions={<Button onClick={reset}>Clear filters</Button>}>Try another view, or clear the search and filters.</EmptyState>}
      </div>
      <Pagination page={page} pageSize={PAGE} total={d.total} onChange={setPage} className="mt-3" />

      {ids.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 flex flex-col items-center gap-2 px-4">
          <BulkBar count={ids.length} onClear={() => setSel({})}>
            <label className="flex items-center gap-2 font-mono text-[0.72rem] uppercase">Submit to
              <Select value={approverId} onChange={(e) => setApprover(e.target.value)} className="h-8 text-ink">
                {approvers.length ? approvers.map((p) => <option key={p.id} value={p.id}>{p.initials} {p.name}</option>) : <option value="">No reviewer available</option>}
              </Select>
            </label>
            <Button variant="primary" loading={bulk.isPending} disabledReason={!approverId ? "Ask an administrator to give someone the Lease reviewer role" : undefined} onClick={submit}>Submit</Button>
            <Button variant="danger" onClick={() => setConfirmDelete(ids)}>Delete</Button>
          </BulkBar>
        </div>
      )}
      <ConfirmModal open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)} danger title={`Delete ${confirmDelete?.length === 1 ? "this draft" : `${confirmDelete?.length} drafts`}?`}
        description="Drafts are removed for good. Approved leases are never affected." confirmLabel="Delete" onConfirm={() => confirmDelete && void removeDrafts(confirmDelete)} />
    </section>
  );
}
