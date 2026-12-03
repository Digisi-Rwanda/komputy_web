"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Download, History, X } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { showCode } from "@/lib/code";
import { useImports } from "@/lib/leases/imports";
import { age } from "@/lib/leases/inbox";
import { openUrl } from "@/lib/leases/reports";
import {
  intakeDownload, useIntakeBatch, useIntakeFields, useIntakeHistory, useIntakePresets, useSaveMapping, useUploadIntake,
  type IntakeBatch, type IntakeField, type SheetMapping, type SheetRole,
} from "@/lib/leases/intake";
import { cn } from "@/lib/utils";
import { QueryState } from "../lease-ui";
import { intakeShell } from "./chooser";
import { ExtractionReview } from "./extraction-review";
import { card, DropZone, useWriteBlock } from "./intake-ui";
import { ReviewQueue } from "./review-queue";
import { useIntakeNav } from "./upload-contracts";

const ROLES: [SheetRole, string][] = [["leases", "Leases (one row per lease)"], ["payments", "Payments"], ["options", "Options"], ["components", "Components"], ["documents", "Documents (file per lease)"], ["ignore", "Ignore this sheet"]];
// Array columns are dotted keys (server contract); a leases sheet may also map payments.* (one line over the whole term).
const ARRAY_KEYS: Record<Exclude<SheetRole, "leases" | "ignore">, string[]> = {
  payments: ["lease_ref", ...["from", "to", "amount", "frequency", "kind", "index_name", "index_base"].map((k) => `payments.${k}`)],
  options: ["lease_ref", ...["kind", "exercise_from", "exercise_to", "new_end_date", "price", "reasonably_certain"].map((k) => `options.${k}`)],
  components: ["lease_ref", ...["name", "kind", "amount", "frequency"].map((k) => `components.${k}`)],
  documents: ["lease_ref", "documents.file_name"],
};

export function ImportSheet() {
  const sp = useSearchParams(), nav = useIntakeNav();
  const code = sp.get("code"), item = sp.get("item"), step = sp.get("step");
  const [hist, setHist] = useState(false);
  const history = (
    <Button variant="secondary" size="sm" className="w-auto rounded-full" icon={<History className="size-4" />} text="Import history" onClick={() => setHist(true)} />
  );
  const body = code && item ? <ExtractionReview code={code} id={item} />
    : code && step === "mapping" ? <Mapping code={code} onDone={() => nav({ step: "review" })} />
    : code ? <ReviewQueue code={code} onEditMapping={() => nav({ step: "mapping" })} />
    : <Upload onDone={(c) => nav({ code: c, step: "mapping" })} />;
  return intakeShell(
    "Import a spreadsheet",
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {!code && <p className="mr-auto text-sm text-content-subtle">Our template or any other layout. You confirm how columns map before anything is checked.</p>}
        <span className="ml-auto flex flex-wrap gap-2">
          <button type="button" onClick={() => openUrl(intakeDownload("template")).catch((e: Error) => toast.error(e.message))} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-brand-700 hover:bg-bg-subtle">
            <Download className="size-4" /> Template v2
          </button>
          {history}
        </span>
      </div>
      {body}
      <HistorySheet open={hist} onClose={() => setHist(false)} onOpen={(b) => { setHist(false); nav({ mode: b.kind === "documents" ? "contracts" : "import", code: b.code, step: "review", item: null }); }} />
    </div>,
  );
}

function Upload({ onDone }: { onDone: (code: string) => void }) {
  const up = useUploadIntake(), block = useWriteBlock();
  const [pct, setPct] = useState<number | null>(null);
  const [name, setName] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <DropZone
        accept=".xlsx,.xlsm,.csv"
        max={1}
        title="Drop a workbook here or choose a file"
        hint="xlsx, xlsm or csv · up to 10,000 leases · 20 MB · every sheet is read"
        disabled={block ?? (up.isPending ? `Uploading ${name} · ${Math.round((pct ?? 0) * 100)}%` : undefined)}
        onFiles={([f]) => {
          if (f.size > 20 * 1024 * 1024) return void toast.error("The file is over 20 MB.");
          setName(f.name);
          setPct(0);
          up.mutate({ kind: "sheet", files: [f], onProgress: (_, x) => setPct(x) }, { onSuccess: onDone, onError: (e) => toast.error(e.message), onSettled: () => setPct(null) });
        }}
      />
      {pct != null && <ProgressBar value={Math.round(pct * 100)} max={100} className="h-1.5 [&>div]:bg-brand-600" />}
    </div>
  );
}

/** Per sheet: role; per column: header, sample values, Komputy field (server auto-match preselected). */
function Mapping({ code, onDone }: { code: string; onDone: () => void }) {
  const q = useIntakeBatch(code), fq = useIntakeFields(), presets = useIntakePresets();
  const save = useSaveMapping(code), block = useWriteBlock();
  const b = q.data;
  const [map, setMap] = useState<SheetMapping[]>([]);
  const [saveAs, setSaveAs] = useState("");
  useEffect(() => { if (b?.mapping) setMap(b.mapping); }, [b?.code, b?.preset, b?.mapping?.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!b || !fq.data) return <QueryState q={!b ? q : fq} className="h-96">{null}</QueryState>;
  if (b.status === "processing" || b.status === "uploading")
    return (
      <section aria-live="polite" className={cn(card, "flex flex-col gap-2 p-5")}>
        <p className="text-sm text-content-emphasis">Reading the workbook · {b.progress}%</p>
        <ProgressBar value={b.progress} max={100} className="h-2 [&>div]:bg-brand-600" />
      </section>
    );
  if (!b.mapping?.length) return <Banner variant="warning" title="No sheets with headers were found in this file." description="Check the file has a header row, or start from the template." />;
  const fields = fq.data;
  const setSheet = (i: number, p: Partial<SheetMapping>) => setMap((m) => m.map((s, j) => (j === i ? { ...s, ...p } : s)));
  const leaseSheets = map.filter((s) => s.role === "leases");
  const used = new Set(leaseSheets.flatMap((s) => Object.values(s.columns)));
  const missing = fields.filter((f) => f.required && !used.has(f.key));
  const commit = (preset?: string | null) =>
    save.mutate(
      { mapping: map.map(({ samples: _s, ...m }) => m), preset: preset === undefined ? b.preset : preset, ...(saveAs.trim() && { saveAs: saveAs.trim() }) },
      { onSuccess: () => { if (preset === undefined) { toast.success("Mapping saved, checking rows"); onDone(); } }, onError: (e) => toast.error(e.message) },
    );

  return (
    <div className="flex flex-col gap-5">
      <section className={cn(card, "flex flex-wrap items-end gap-4 p-5")}>
        <label className="flex min-w-56 flex-1 flex-col gap-1.5 text-sm font-medium text-content-emphasis">
          Layout preset
          <Select value={b.preset ?? ""} disabled={!!block || save.isPending} onChange={(e) => commit(e.target.value || null)}>
            <option value="">Auto detect</option>
            {(presets.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </Select>
        </label>
        <p className="min-w-56 flex-[2] text-xs text-content-subtle">
          {presets.data?.find((p) => p.id === b.preset)?.description ?? "Columns were matched by header names and sample values. Check each one below."}
        </p>
      </section>

      {map.map((s, i) => (
        <section key={s.sheet} className={cn(card, "flex flex-col gap-3 p-5")}>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto font-display text-base font-medium tracking-[-0.01em] text-content-emphasis">{s.sheet}</h2>
            <Select aria-label={`Role of sheet ${s.sheet}`} className="h-9 w-60" value={s.role} disabled={!!block} onChange={(e) => setSheet(i, { role: e.target.value as SheetRole })}>
              {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </div>
          {s.role !== "ignore" && (
            <div className="overflow-x-auto rounded-xl border border-border-subtle">
              <table className="w-full min-w-[640px] text-sm">
                <caption className="sr-only">Columns of {s.sheet}</caption>
                <thead className="bg-bg-muted text-left text-xs text-content-subtle">
                  <tr>{["Your column", "Sample values", "Komputy field", "Match"].map((h) => <th key={h} scope="col" className="px-4 py-2 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {Object.entries(s.columns).map(([h, k]) => {
                    const auto = b.mapping?.find((x) => x.sheet === s.sheet)?.columns[h];
                    const samp = (s.samples?.[h] ?? []).filter(Boolean).slice(0, 3);
                    return (
                      <tr key={h} className="border-t border-border-subtle">
                        <th scope="row" className="px-4 py-2 text-left font-medium text-content-emphasis">{h}</th>
                        <td className="max-w-60 truncate px-4 py-2 text-xs text-content-subtle">{samp.length ? samp.join(" · ") : "No preview"}</td>
                        <td className="px-4 py-2">
                          <FieldSelect label={`Field for ${h}`} role={s.role} fields={fields} value={k} disabled={!!block} onChange={(v) => setSheet(i, { columns: { ...s.columns, [h]: v } })} />
                        </td>
                        <td className="px-4 py-2">
                          {!k ? <ToneBadge tone="neutral">Not used</ToneBadge> : k === auto ? <ToneBadge tone="positive">Auto matched</ToneBadge> : <ToneBadge tone="info">Changed</ToneBadge>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      {missing.length > 0 && <Banner variant="warning" title={`Not mapped yet: ${missing.map((f) => f.label).join(", ")}`} description="Required fields left unmapped show as errors on every row; you can still fill them in the fix grid." />}
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-full border border-border-subtle bg-bg-default py-2 pl-4 pr-2 shadow-sm">
        <Input aria-label="Save mapping as (optional)" placeholder="Save mapping as… (optional)" value={saveAs} maxLength={80} onChange={(e) => setSaveAs(e.target.value)} className="h-9 w-full max-w-64 rounded-full" disabled={!!block} />
        <Button variant="brand" className="ml-auto w-auto rounded-full" text="Save and check rows" disabledTooltip={block ?? (leaseSheets.length ? undefined : "Mark one sheet as Leases")} loading={save.isPending} onClick={() => commit()} />
      </div>
    </div>
  );
}

function FieldSelect({ label, role, fields, value, disabled, onChange }: { label: string; role: SheetRole; fields: IntakeField[]; value: string | null; disabled: boolean; onChange: (v: string | null) => void }) {
  const groups = role === "leases" ? [...new Set(fields.map((f) => f.group))] : [];
  return (
    <Select aria-label={label} className="h-9 min-w-52" value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">Don&apos;t import</option>
      {role === "leases"
        ? groups.map((g) => (
            <optgroup key={g} label={g}>
              {fields.filter((f) => f.group === g).map((f) => <option key={f.key} value={f.key}>{f.label}{f.required ? " *" : ""}</option>)}
            </optgroup>
          ))
        : role !== "ignore" && ARRAY_KEYS[role].map((k) => <option key={k} value={k}>{k.replace(".", ": ").replaceAll("_", " ")}</option>)}
      {role === "leases" && (
        <optgroup label="Payment (one line over the term)">
          {ARRAY_KEYS.payments.slice(1).map((k) => <option key={k} value={k}>{k.replace(".", ": ").replaceAll("_", " ")}</option>)}
        </optgroup>
      )}
    </Select>
  );
}

function HistorySheet({ open, onClose, onOpen }: { open: boolean; onClose: () => void; onOpen: (b: IntakeBatch) => void }) {
  const h = useIntakeHistory(), old = useImports();
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()} contentProps={{ style: { "--sheet-width": "560px" } as CSSProperties }}>
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle p-5">
          <div>
            <Sheet.Title>Import history</Sheet.Title>
            <Sheet.Description>Spreadsheet and contract batches, newest first.</Sheet.Description>
          </div>
          <Sheet.Close asChild>
            <button type="button" aria-label="Close" className="rounded-md p-1 text-content-subtle hover:bg-bg-muted"><X className="size-4" /></button>
          </Sheet.Close>
        </div>
        <div className="flex flex-col gap-6 p-5">
          <ul className="flex flex-col divide-y divide-border-subtle">
            {(h.isPending || h.isError) && <li><QueryState q={h} className="h-24">{null}</QueryState></li>}
            {h.data?.map((b) => (
              <li key={b.code}>
                <button type="button" onClick={() => onOpen(b)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-3 text-left text-sm hover:bg-bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                  <span className="font-mono text-xs text-content-emphasis">{showCode(b.code)}</span>
                  <span className="min-w-0 flex-1 truncate text-content-default">{b.fileNames.length === 1 ? b.fileNames[0] : `${b.fileNames.length} contracts`}</span>
                  <ToneBadge tone={b.status === "done" ? "positive" : b.status === "failed" ? "negative" : b.status === "cancelled" ? "neutral" : "info"}>{b.status}</ToneBadge>
                  <span className="w-full text-xs text-content-subtle">{b.kind === "documents" ? "Contracts" : "Spreadsheet"} · {b.counts.created} created · {b.createdBy} · {age(b.createdAt)}</span>
                </button>
              </li>
            ))}
            {h.isSuccess && !h.data.length && <li className="py-6 text-center text-sm text-content-subtle">No batches yet.</li>}
          </ul>
          {!!old.data?.length && (
            <section className="flex flex-col gap-2">
              <h3 className="text-xs font-medium uppercase tracking-wide text-content-subtle">Earlier imports</h3>
              <ul className="flex flex-col divide-y divide-border-subtle text-sm">
                {old.data.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2.5">
                    <span className="font-mono text-xs text-content-emphasis">{showCode(i.id)}</span>
                    <span className="min-w-0 flex-1 truncate text-content-default">{i.fileName}{i.rowCount ? ` · ${i.rowCount} rows` : ""}</span>
                    <span className="text-xs text-content-subtle">{i.status.replace("_", " ")} · {age(i.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </Sheet>
  );
}
