"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronRight, Download, FileText, KeyRound, MoreVertical, Pencil, Calculator, RefreshCw, Trash2, TrendingDown, Upload, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { MonoId } from "@/components/app/atoms/Numbers";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Banner } from "@/components/app/molecules/Cards";
import { Tabs } from "@/components/app/molecules/Controls";
import { ConfirmModal, Menu } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { LineChart, fmtCompact } from "@/components/app/charts";
import { dateLabel, isLoan, num, toLoanRows, toRows, type EventKind } from "@/lib/app/adapters/leases";
import { docUrl, errText, openUrl, useDeleteDoc, useDuplicateLease, useDuplicates, useLease, useLeaseAudit, useSchedule, useUploadDoc } from "@/lib/hooks/leases";
import { Cell, Failed, Loading, SectionTitle, fmt, leaseHref, when } from "./parts";
import { ScheduleTable } from "./Schedule";
import { EventSheet, useEventBody } from "./EventSheet";
import { LeaseClassificationCell } from "./Classification";
import { downloadSchedule } from "./Register";

type Tab = "summary" | "schedule" | "versions" | "documents" | "audit";
type Win = "term" | "12" | "3";
const EVENTS: { kind: EventKind; icon: typeof Pencil; title: string; body: string; danger?: boolean }[] = [
  { kind: "modification", icon: Pencil, title: "Modify", body: "Change payments, scope or rate; previews the remeasurement before you save." },
  { kind: "term", icon: RefreshCw, title: "Extend / shorten", body: "New end date; shows the liability adjustment first." },
  { kind: "index", icon: Calculator, title: "Index change", body: "Payments reset by an index; remeasures the liability." },
  { kind: "sublease", icon: KeyRound, title: "Sublet", body: "Rent all or part of it on to someone else; says whether it's a finance or operating sublease." },
  { kind: "impairment", icon: TrendingDown, title: "Write down", body: "The asset is worth less to you than its book value, for example an empty shop. Writes it down; what you owe stays." },
  { kind: "termination", icon: XCircle, title: "Terminate", body: "End early; shows the gain or loss before you confirm.", danger: true },
];
const KINDS: EventKind[] = ["modification", "term", "index", "sublease", "impairment", "termination"];
const FREQ: Record<string, string> = { monthly: "a month", quarterly: "a quarter", semiannual: "every six months", annual: "a year" };

export function LeaseDetail({ id }: { id: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { view: l, data: raw, isLoading, error, refetch } = useLease(id);
  const sched = useSchedule(id, !!l && !l.draft);
  const events = useEventBody(id, raw?.exempt);
  const [tab, setTab] = useState<Tab>("schedule");
  const audit = useLeaseAudit(id, tab === "audit");
  const dups = useDuplicates(l?.draft ? id : "").data ?? [];
  const [win, setWin] = useState<Win>("term");
  const [event, setEvent] = useState<EventKind | null>(() => KINDS.find((k) => k === sp.get("event")) ?? null);
  const [ending, setEnding] = useState<{ index: number; sublessee: string; endDate: string } | null>(null);
  const [delDoc, setDelDoc] = useState<{ id: string; name: string } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const upload = useUploadDoc(id), del = useDeleteDoc(id), dup = useDuplicateLease();

  useEffect(() => { if (l?.draft) router.replace(`/leases/new?id=${id}`); }, [l?.draft, id, router]); // drafts are edited in the wizard
  if (isLoading || l?.draft) return <Loading />;
  if (!l || !raw) return <Failed error={error} retry={() => refetch()} />;

  const loan = raw.versions.some(isLoan); // a sale and leaseback that isn't a sale: the loan from the buyer, with no lease beside it
  const all = (loan ? toLoanRows : toRows)(sched.data?.monthly ?? []);
  const today = new Date().toISOString().slice(0, 7);
  const firstOpen = (sched.data?.monthly ?? []).findIndex((r) => r.month.slice(0, 7) >= today);
  const offOn = events.offOn, off = !!offOn && offOn <= new Date().toISOString().slice(0, 10); // a finance lease until then, an operating lease since
  const s = firstOpen < 0 || off ? [] : all.slice(firstOpen, offOn ? sched.data!.monthly.filter((r) => r.month.slice(0, 7) <= offOn.slice(0, 7)).length : undefined);
  const n = win === "term" ? s.length : Math.min(s.length, Number(win));
  const every = n > 24 ? 12 : 1; // yearly points over the term, monthly when zoomed in
  const pts = s.slice(0, n).filter((_, i) => i % every === 0 || i === n - 1).map((r) => ({ label: r.period.replace(/ 20/, " "), value: r.closing, compare: r.rouClosing }));
  const live = l.active && s.length > 0;
  // what is owed today: the month's opening balance, or in the month the lease comes onto the balance sheet, what came on
  const onNow = live && s[0].opening === 0 && sched.data!.monthly[firstOpen].month.slice(0, 7) === today;
  const owed = live ? (onNow ? s[0].closing + s[0].payment - s[0].interest : s[0].opening) : 0;
  const asset = live ? (onNow ? s[0].rouClosing + s[0].dep : s[0].rouOpening) : 0;
  const rate = events.changeRate ?? l.rate, rateFrom = events.changeRate == null && l.rateSource === "override" ? "own rate" : "company rate";
  const cur = l.currency;
  // the lease's own currency on every amount: a lease in another currency must not read as one in yours
  const inCur = (v: React.ReactNode) => <>{cur && <span className="mr-1 text-sm font-normal text-body">{cur}</span>}{v}</>;
  const onFiles = (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    if (f.size > 25 * 1048576) return toast("Documents can be up to 25 MB");
    setProgress(0);
    upload.mutate({ file: f, onProgress: (x) => setProgress(x * 100) }, { onSuccess: () => toast(`${f.name} uploaded`), onError: (e) => toast(errText(e)), onSettled: () => setProgress(null) });
  };
  const docList = (
    l.docs.length ? (
      <ul className="divide-y divide-line border-y border-line">
        {l.docs.map((f) => (
          <li key={f.id} className="flex items-center gap-2 py-2 font-ui text-sm">
            <FileText aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-blue" /><span className="min-w-0 flex-1 truncate" title={f.name}>{f.name}</span><span className="font-mono text-xs text-subtle">{f.size}</span>
            <button type="button" aria-label={`Download ${f.name}`} onClick={() => void openUrl(docUrl(id, f.id)).catch((e) => toast(errText(e)))} className="grid size-8 place-items-center text-blue hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue"><Download aria-hidden className="size-4" /></button>
            <button type="button" aria-label={`Delete ${f.name}`} onClick={() => setDelDoc(f)} className="grid size-8 place-items-center text-body hover:bg-fill hover:text-bad focus-visible:outline-2 focus-visible:outline-blue"><Trash2 aria-hidden className="size-4" /></button>
          </li>
        ))}
      </ul>
    ) : <p className="font-ui text-sm text-body">No documents yet. Attach the signed contract and any lessor quotes.</p>
  );

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-wrap items-start gap-4">
        <Button variant="icon" href="/leases" aria-label="Back to leases" className="size-10"><ArrowLeft aria-hidden className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 truncate font-display text-[30px] leading-tight tracking-[-0.03em] text-ink" title={l.name}>{l.name}</h1>
            <MonoId>{l.code}</MonoId><StatusChip status={l.status} /><span className="border border-line-blue px-1.5 font-mono text-xs text-blue">v{l.version}</span>
          </div>
          <p className="mt-1 font-mono text-[0.72rem] tracking-[0.04em] text-body uppercase">
            {l.counterparty} · {l.cls} · {l.start} - {l.end}{live && <> · {s.length} months left</>}{loan ? <> · a loan from the buyer, not a lease</> : rate != null && <> · discount rate {rate.toFixed(2)}% ({rateFrom})</>}{l.approvedAt && <> · approved by {l.approvedBy ?? "-"} {when(l.approvedAt)}</>}
          </p>
        </div>
        <Button disabled={!live && !off} onClick={() => void downloadSchedule(id, l.code).catch((e) => toast(errText(e)))}>Download schedule <Download aria-hidden className="size-3.5" /></Button>
        <Menu trigger={<button type="button" aria-label="More actions" className="grid size-9 place-items-center border border-line-2 bg-white hover:border-ink focus-visible:outline-2 focus-visible:outline-blue"><MoreVertical aria-hidden className="size-4" /></button>}
          items={[
            { label: "Duplicate as draft", onSelect: () => dup.mutate(raw, { onSuccess: (c) => { toast(`${c.code} created from ${l.code}`); router.push(`/leases/new?id=${c.id}`); }, onError: (e) => toast(errText(e)) }) },
            { label: "Copy link", onSelect: () => void navigator.clipboard?.writeText(location.href).then(() => toast("Link copied")) },
          ]} />
      </header>

      {dups.length > 0 && <Banner tone="warning" className="mt-4"><b>Possible duplicate:</b> {dups.map((x, i) => <span key={x.id}>{i > 0 && ", "}<Link href={leaseHref(x.id)} className="text-blue hover:underline">{x.code} · {x.name}</Link></span>)}</Banner>}
      {raw.verificationFailed && <Banner tone="warning" className="mt-4">The engine’s checks failed on the last calculation. Recalculate before the next close.</Banner>}

      <Tabs className="mt-5 overflow-x-auto" label="Lease sections" value={tab} onChange={setTab}
        items={[{ value: "summary", label: "Summary" }, { value: "schedule", label: "Schedule" }, { value: "versions", label: "Versions", count: l.versions.length }, { value: "documents", label: "Documents", count: l.docs.length }, { value: "audit", label: "Audit" }]} />

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[["What you owe today", inCur(fmt(live ? owed : events.expensed ? 0 : l.liability))], ["Right-of-use asset today", loan ? <span key="none" className="text-sm text-body">None: the asset stays yours</span> : inCur(fmt(live ? asset : events.expensed ? 0 : l.rou))], ["Rent", l.payment != null ? <>{inCur(fmt(l.payment))} <span className="text-sm text-body">({l.frequency}, {l.timing === "advance" ? "in advance" : "in arrears"})</span></> : "-"], ["Remaining", live ? `${s.length} of ${all.length} months` : "-"]].map(([k, v]) => (
          <div key={String(k)} className="min-w-0 border border-line bg-white p-4"><dt className="font-mono text-[0.7rem] tracking-[0.06em] text-body uppercase">{k}</dt><dd className="mt-1 truncate font-mono text-xl text-ink tabular-nums">{v}</dd></div>
        ))}
      </dl>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_340px]">
        <div role="tabpanel" aria-label={tab} className="min-w-0">
          {tab === "schedule" && (sched.isLoading ? <Cell title="Schedule"><p className="font-ui text-sm text-body">Loading the schedule…</p></Cell> : live ? (
            <Cell title={loan ? "What you owe the buyer, over the leaseback" : "What you owe and the asset, over the lease"} sub={`${s[0].period} - ${s.at(-1)!.period} · ${cur}`} className="p-0 [&>div:first-of-type]:p-5 [&>div:first-of-type]:pb-0"
              right={<div role="radiogroup" aria-label="Window" className="flex gap-1">{(["term", "12", "3"] as Win[]).map((w) => <button key={w} type="button" role="radio" aria-checked={win === w} onClick={() => setWin(w)} className={cn("h-8 border px-3 font-mono text-[0.7rem] uppercase focus-visible:outline-2 focus-visible:outline-blue", win === w ? "border-blue bg-blue text-white" : "border-line-2 hover:border-ink")}>{w === "term" ? "Term" : `${w}M`}</button>)}</div>}>
              <div className="px-5"><LineChart title={loan ? `${l.code} loan rundown` : `${l.code} liability and ROU rundown`} data={loan ? pts.map(({ label, value }) => ({ label, value })) : pts} height={220} legend={loan ? undefined : ["What you owe (lease liability)", "Right-of-use asset"]} format={(v) => fmtCompact(v)}
                tooltip={(p, i) => { const r = s[Math.min(i * every, n - 1)]; return <><div className="font-medium">{p.label}</div><div>{loan ? "Loan" : "Liability"} {fmtCompact(p.value)}</div>{!loan && <div>Asset {fmtCompact(p.compare ?? 0)}</div>}<div className="text-subtle">Interest {fmt(r.interest)}</div></>; }} /></div>
              <div className="mt-4 border-t border-line"><ScheduleTable rows={s} loan={loan} pageSize={12} note={loan ? undefined : rate != null ? `Interest is ${(((1 + rate / 100) ** (1 / 12) - 1) * 100).toFixed(3)}% a month, which compounds to ${rate.toFixed(2)}% a year` : undefined} /></div>
            </Cell>
          ) : <Cell title="Schedule"><p className="font-ui text-sm text-body">{l.status === "terminated" ? "This lease was terminated; no balances remain." : l.status === "pending" ? "The schedule is calculated once this version is approved." : off ? `This has been an operating lease since ${dateLabel(offOn)}, so its rent is an expense. Nothing is owed on the balance sheet any more. Download schedule has the months until then.` : all.length ? "The term has ended; no balances remain." : raw.exempt ? "This lease is expensed under the short-term or low-value exemption, so nothing is owed on the balance sheet and there is no schedule to show." : events.expensed ? "This is an operating lease, so its rent is an expense. Nothing is owed on the balance sheet and there is no schedule to show." : "No schedule has been calculated for this lease yet."}</p></Cell>)}
          {tab === "summary" && (
            <Cell title="Summary"><dl className="grid gap-x-6 gap-y-3 font-ui text-sm sm:grid-cols-2">
              {[["Landlord", l.counterparty], ["Asset type", l.cls], ["Location", l.location || "-"], ["Start date", l.start], ["End date", l.end], ["Discount rate", loan ? "Not used: a loan" : rate != null ? `${rate.toFixed(2)}% (${rateFrom})` : "-"], ["Currency", cur], ["Status", l.status]].map(([k, v]) => <div key={k} className="min-w-0"><dt className="font-mono text-[0.68rem] text-body uppercase">{k}</dt><dd className="truncate text-ink capitalize" title={v}>{v}</dd></div>)}
            </dl></Cell>
          )}
          {tab === "summary" && <LeaseClassificationCell id={id} />}
          {tab === "summary" && l.subleases.length > 0 && (
            <Cell title="Sublet" sub={`You are the lessor of these subleases (${events.smes ? "IFRS for SMEs 20.25" : "IFRS 16 B58"})`}>
              <ul className="divide-y divide-line font-ui text-sm">
                {l.subleases.map((x, i) => (
                  <li key={i} className="grid gap-1 py-2.5">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <b>{x.sublessee}</b>
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs uppercase">{x.ended ? "Ended early" : `${events.smes ? "operating" : x.classification} sublease`}</span>
                        {l.active && !x.ended && x.endDate >= new Date().toISOString().slice(0, 10) && <Button size="sm" aria-label={`End the sublease to ${x.sublessee} early`} onClick={() => { setEnding({ index: i, sublessee: x.sublessee, endDate: x.endDate }); setEvent("sublease_end"); }}>End early</Button>}
                      </span>
                    </span>
                    <span className="text-body">{Number(x.share) < 1 ? `${Math.round(Number(x.share) * 100)}% of the space` : "All of it"}, {dateLabel(x.start)} to {dateLabel(x.endDate)}, {cur} {fmt(num(x.amount))} {FREQ[x.frequency] ?? x.frequency} {x.timing === "advance" ? "in advance" : "in arrears"}{Number(x.escalationPct || 0) > 0 ? `, rising ${x.escalationPct}% a year` : ""}</span>
                    {x.ended && <span className="text-body">The space came back on {dateLabel(x.ended)}.{num(x.endFee ?? "0") !== 0 && ` ${num(x.endFee!) > 0 ? "They paid you" : "You paid them"} ${cur} ${fmt(Math.abs(num(x.endFee!)))} for leaving early.`}</span>}
                    <span className="text-xs text-subtle">{events.smes && x.classification === "finance" ? "Recorded under IFRS 16 as a finance sublease. Under IFRS for SMEs Komputy books it as an operating lease." : x.override ? `Komputy suggested ${x.suggested}; classified ${x.classification} because: ${x.override}` : x.basis}</span>
                  </li>
                ))}
              </ul>
            </Cell>
          )}
          {tab === "versions" && <Cell title="Versions"><ol className="divide-y divide-line font-ui text-sm">{[...l.versions].reverse().map((v) => <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span className="flex items-center gap-2"><b className="font-mono">v{v.n}</b> {v.label} <StatusChip status={v.status} /></span><span className="text-subtle">effective {v.effective} · {when(v.at)}</span>{v.reason && <p className="w-full text-xs text-body">{v.reason}</p>}</li>)}</ol></Cell>}
          {tab === "documents" && <Cell title="Documents">{docList}</Cell>}
          {tab === "audit" && <Cell title="Audit">{audit.isLoading ? <p className="font-ui text-sm text-body">Loading…</p> : <ol className="divide-y divide-line font-ui text-sm">{(audit.data ?? []).map((a, i) => <li key={i} className="flex flex-wrap justify-between gap-2 py-2.5"><span>{a.action} <span className="text-body">· {a.object}</span></span><span className="text-subtle">{a.actor} · {when(a.at)}</span></li>)}{!audit.data?.length && <li className="py-2.5 text-body">No audit entries yet.</li>}</ol>}</Cell>}
        </div>

        <aside className="grid content-start gap-3">
          <Cell>
            <SectionTitle>Events</SectionTitle>
            <ul className="grid gap-2">
              {EVENTS.filter((e) => e.kind !== "impairment" || !(events.expensed || loan)).map((e) => (
                <li key={e.kind}><button type="button" onClick={() => setEvent(e.kind)} disabled={!l.active} title={l.active ? undefined : "Only active leases take events"} className={cn("flex w-full items-start gap-3 border p-3 text-left hover:border-ink focus-visible:outline-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:opacity-50", e.danger ? "border-s3/40" : "border-line-2")}>
                  <e.icon aria-hidden strokeWidth={1.5} className={cn("mt-0.5 size-5 shrink-0", e.danger ? "text-bad" : "text-blue")} />
                  <span className="flex-1"><span className={cn("block font-mono text-[0.75rem] uppercase", e.danger && "text-bad")}>{e.title}</span><span className="block font-ui text-xs text-body">{events.body(e.kind, e.body)}</span></span>
                  <ChevronRight aria-hidden className="size-4 self-center" />
                </button></li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[0.64rem] tracking-[0.04em] text-body uppercase">Each event creates a new version and needs approval</p>
          </Cell>
          <Cell>
            <SectionTitle>Documents · {l.docs.length}</SectionTitle>
            {docList}
            <input ref={file} type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
            <Button onClick={() => file.current?.click()} loading={upload.isPending} className="mt-2 w-full justify-center border-blue text-blue"><Upload aria-hidden className="size-3.5" />{progress != null ? `Uploading ${Math.round(progress)}%` : "Upload document"}</Button>
          </Cell>
          <Cell>
            <SectionTitle>Versions</SectionTitle>
            <ol className="flex flex-wrap justify-between gap-3">
              {l.versions.slice(-4).map((v, i, a) => <li key={v.id} className="grid justify-items-center gap-1 text-center"><span aria-hidden className={cn("size-3", i === a.length - 1 ? "bg-blue" : "bg-line-2")} /><span className="font-ui text-xs text-ink">v{v.n} {v.label}</span><span className="font-ui text-[0.68rem] text-subtle">{v.effective}</span></li>)}
            </ol>
          </Cell>
        </aside>
      </div>
      <EventSheet key={`${event ?? "none"}-${ending?.index ?? ""}`} ending={ending} lease={{ id, code: l.code, rev: l.rev, currency: cur, exempt: raw.exempt }} kind={event} onClose={() => { setEvent(null); setEnding(null); }} />
      <ConfirmModal open={!!delDoc} onOpenChange={(o) => !o && setDelDoc(null)} danger title={`Delete ${delDoc?.name}?`} description="The file is removed from this lease. The audit trail keeps a record." confirmLabel="Delete"
        onConfirm={() => delDoc && del.mutate(delDoc.id, { onSuccess: () => toast(`${delDoc.name} deleted`), onError: (e) => toast(errText(e)) })} />
    </div>
  );
}
