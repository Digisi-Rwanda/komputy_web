"use client";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Circle, Download } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { Banner } from "@/components/app/molecules/Cards";
import { toast } from "@/components/app/molecules/Toast";
import { cn } from "@/lib/cn";
import type { NoteTable } from "@/lib/app/adapters/leases";
import { errText, useLeaseNotes, useRequestReport } from "@/lib/hooks/leases";
import { Cell, NUM, TD, TH } from "./parts";

const fmt = (v: string) => {
  const n = Number(v);
  if (v === "" || Number.isNaN(n)) return v;
  if (n === 0) return "-";
  const s = Math.abs(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `(${s})` : s;
};

function Table({ t }: { t: NoteTable }) {
  return (
    <div className="overflow-x-auto">
      {t.title && <p className="mb-1 font-ui text-xs font-medium text-ink">{t.title}</p>}
      <table className="w-full font-ui text-sm">
        <thead><tr>{t.columns.map((c, i) => <th key={i} className={cn(TH, i > 0 && "text-right")}>{c}</th>)}</tr></thead>
        <tbody>
          {t.rows.map((r, i) => (
            <tr key={i} className={cn(r.kind === "total" && "font-medium text-ink", r.kind === "heading" && "font-mono text-[11px] uppercase tracking-wide text-subtle")}>
              <td className={cn(TD, "whitespace-normal")} colSpan={r.kind === "heading" ? t.columns.length : undefined}>{r.label}</td>
              {r.values.map((v, j) => <td key={j} className={cn(TD, NUM, Number.isNaN(Number(v)) && "font-ui text-xs text-subtle")}>{fmt(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The IFRS 16 notes for the period, as they'd appear in the financial statements, with the Excel download. */
export function LeaseNotesCell({ period }: { period: string }) {
  const q = useLeaseNotes(period);
  const req = useRequestReport();
  const [showChecklist, setShowChecklist] = useState(false);
  const d = q.data;
  const download = () => req.mutate({ kind: "disclosure", period }, { onSuccess: (ok) => toast(ok ? "Notes downloaded" : "The workbook is still being prepared. It will appear under Generated files."), onError: (e) => toast(errText(e)) });
  return (
    <Cell
      title={q.data?.framework === "IFRS for SMEs" ? "IFRS for SMEs lease notes" : q.data?.ifrs18?.applies ? "IFRS 16 notes, presented under IFRS 18" : "IFRS 16 notes"}
      sub={d ? `Year to ${d.periodEnd}, with ${d.priorPeriodEnd} as comparative · ${d.currency} · ${d.framework === "IFRS for SMEs" ? `${d.leases} finance, ${d.exemptLeases} operating` : `${d.leases} lease${d.leases === 1 ? "" : "s"} on the balance sheet${d.exemptLeases ? `, ${d.exemptLeases} expensed` : ""}`}` : "The lease notes for your financial statements, from the approved schedules."}
      right={<Button size="sm" loading={req.isPending && req.variables?.kind === "disclosure"} disabledReason={period ? undefined : "No period"} onClick={download}>Excel <Download aria-hidden className="size-3.5" /></Button>}
    >
      {q.isLoading && <p className="font-ui text-sm text-subtle">Preparing the notes…</p>}
      {q.isError && <p className="font-ui text-sm text-bad">{errText(q.error)}</p>}
      {d && (
        <div className="flex flex-col gap-6">
          {d.warnings.map((w) => <Banner key={w} tone="warning">{w}</Banner>)}
          {d.notes.map((n, i) => (
            <section key={n.id} className="flex flex-col gap-2">
              <h3 className="flex flex-wrap items-baseline gap-2 font-ui text-sm font-medium text-ink">
                {i + 1}. {n.title}<span className="font-mono text-[0.68rem] font-normal text-subtle">{n.refs}</span>
              </h3>
              {n.text.map((t, j) => <p key={j} className="max-w-3xl font-ui text-sm text-body">{t}</p>)}
              {n.tables.map((t, j) => <Table key={j} t={t} />)}
            </section>
          ))}
          <section className="flex flex-col gap-2">
            <button type="button" className="w-fit font-ui text-sm font-medium text-ink underline-offset-2 hover:underline" aria-expanded={showChecklist} onClick={() => setShowChecklist(!showChecklist)}>
              Disclosure checklist: {d.checklist.filter((c) => c.status === "included").length} of {d.checklist.length} items covered
            </button>
            {showChecklist && (
              <ul className="flex flex-col gap-1.5 font-ui text-sm">
                {d.checklist.map((c) => (
                  <li key={c.item} className="flex items-start gap-2">
                    {c.status === "included" ? <CheckCircle2 aria-label="Covered" className="mt-0.5 size-4 shrink-0 text-ok" /> : c.note.startsWith("Add") ? <AlertCircle aria-label="Add yourself" className="mt-0.5 size-4 shrink-0 text-ochre" /> : <Circle aria-label="Not covered" className="mt-0.5 size-4 shrink-0 text-subtle" />}
                    <span className="text-ink">{c.label}</span>
                    <span className="font-mono text-[0.68rem] text-subtle">{c.refs}</span>
                    {c.note && <span className="text-subtle">· {c.note}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </Cell>
  );
}
