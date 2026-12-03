"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, FileX, Quote } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { EmptyState } from "@/components/composed/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  useApproveItem, useIntakeBatch, useIntakeFields, useItemDraft, useItemFile, usePatchItem,
  type ArrayKey, type FieldValue, type IntakeField, type IntakeItem,
} from "@/lib/leases/intake";
import { cn } from "@/lib/utils";
import { QueryState } from "../lease-ui";
import { card, ConfDot, StatusChip, useWriteBlock } from "./intake-ui";
import { useIntakeNav } from "./upload-contracts";

// Wizard order; any group the server adds lands after these.
const GROUPS = ["Contract", "Terms & dates", "Payments", "Rate", "Judgements", "Components"];
const ARRAYS: { key: ArrayKey; group: string; title: string; cols: [string, string][] }[] = [
  { key: "payments", group: "Payments", title: "Payment lines", cols: [["from", "From"], ["to", "To"], ["amount", "Amount"], ["frequency", "Frequency"], ["kind", "Type"], ["index_name", "Index"]] },
  { key: "options", group: "Judgements", title: "Options", cols: [["kind", "Option"], ["exercise_from", "From"], ["exercise_to", "To"], ["new_end_date", "New end"], ["price", "Price"], ["reasonably_certain", "Reasonably certain"]] },
  { key: "components", group: "Components", title: "Components", cols: [["name", "Name"], ["kind", "Kind"], ["amount", "Amount"], ["frequency", "Frequency"]] },
];

/** A field needs a person: low confidence not yet confirmed, or required and empty. */
const flag = (f: IntakeField, v?: FieldValue) => (f.required && !v?.value ? "missing" : v?.confidence === "low" && v.source !== "user" ? "low" : null);

export const fieldLabel = (fields: IntakeField[] | undefined, k: string) => fields?.find((f) => f.key === k)?.label ?? k.replaceAll("_", " ");

/** One item: the document on the left, the extracted fields on the right; each field jumps the viewer to its source page. */
export function ExtractionReview({ code, id }: { code: string; id: string }) {
  const router = useRouter(), nav = useIntakeNav();
  const bq = useIntakeBatch(code), fq = useIntakeFields();
  const item = bq.data?.items?.find((i) => i.id === id);
  if (!bq.data || !fq.data) return <QueryState q={!bq.data ? bq : fq} className="h-[32rem]">{null}</QueryState>;
  if (!item) return <EmptyState icon={FileX} title="This lease isn't in the batch" description="It may have been removed." className="py-12" />;
  return <Review key={item.id} code={code} item={item} fields={fq.data} single={bq.data.kind === "documents" && (bq.data.items?.length ?? 0) === 1} back={() => nav({ item: null })} open={(leaseId) => router.push(`/leases/new?draft=${leaseId}&step=2`)} />;
}

function Review({ code, item, fields, single, back, open }: { code: string; item: IntakeItem; fields: IntakeField[]; single: boolean; back: () => void; open: (leaseId: string) => void }) {
  const block = useWriteBlock();
  const patch = usePatchItem(code), approve = useApproveItem(code), draft = useItemDraft(code);
  const file = useItemFile(code, item.id, !!item.documentId);
  const [src, setSrc] = useState<{ page?: number; quote?: string; label: string } | null>(null);
  const isImg = /\.(png|jpe?g)$/i.test(item.fileName ?? "") || file.data?.contentType?.startsWith("image/");
  const locked = item.status === "created" || item.status === "extracting";
  const flagged = fields.filter((f) => flag(f, item.fields[f.key]));
  const errors = item.issues.filter((i) => i.level === "error");
  const blocked = block ?? (locked ? "Already created" : item.message && item.status !== "approved" ? "Resolve the note above first" : errors.length ? `Fix ${errors.length} error${errors.length > 1 ? "s" : ""} first` : flagged.length ? `Confirm or fill ${flagged.length} highlighted field${flagged.length > 1 ? "s" : ""}` : undefined);
  const save = (k: string, value: string | null) => patch.mutate({ id: item.id, fields: { [k]: value } }, { onError: (e) => toast.error(e.message) });
  const saveArray = (key: ArrayKey, rows: Record<string, FieldValue>[], r: number, c: string, val: string) =>
    patch.mutate(
      { id: item.id, arrays: { [key]: rows.map((row, i) => ({ ...Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v.value])), ...(i === r ? { [c]: val.trim() || null } : {}) })) } },
      { onError: (e) => toast.error(e.message) },
    );
  const doApprove = (thenDraft: boolean) =>
    (item.status === "approved" ? Promise.resolve() : approve.mutateAsync(item.id))
      .then(async () => {
        if (!thenDraft) return void (toast.success(`${item.ref || item.name} approved`), back());
        open((await draft.mutateAsync(item.id)).leaseId);
      })
      .catch((e: Error) => toast.error(e.message));
  const groups = [...new Set([...GROUPS, ...fields.map((f) => f.group)])];
  const issueOf = (k: string) => item.issues.find((i) => i.field === k);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="sm" className="w-auto rounded-full" icon={<ArrowLeft className="size-4" />} text="All leases" onClick={back} />
        <span className="font-mono text-xs text-content-emphasis">{item.ref}</span>
        <span className="min-w-0 truncate text-sm text-content-default">{item.name}</span>
        <StatusChip s={item.status} />
      </div>
      {item.message && <Banner variant={item.status === "error" ? "error" : "info"} title={item.message} />}
      <div className={cn("grid gap-4", item.documentId && "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]")}>
        {item.documentId && (
          <section className={cn(card, "flex flex-col overflow-hidden lg:sticky lg:top-4 lg:h-[calc(100dvh-12rem)]")} aria-label="Contract">
            {src && (
              <div className="flex items-start gap-2 border-b border-border-subtle bg-brand-50/60 px-4 py-3 text-xs" role="status">
                <Quote className="mt-0.5 size-3.5 shrink-0 text-brand-700" />
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-content-emphasis">{src.label}{src.page ? ` · page ${src.page}` : ""}</span>
                  {src.quote && <span className="mt-0.5 block text-content-default">&ldquo;{src.quote}&rdquo;</span>}
                </span>
                <button type="button" className="text-content-subtle hover:text-content-emphasis" onClick={() => setSrc(null)} aria-label="Hide source">×</button>
              </div>
            )}
            {file.data ? (
              isImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={file.data.url} alt={item.fileName ?? "Contract"} className="min-h-[24rem] w-full flex-1 bg-bg-muted object-contain" />
              ) : (
                <iframe key={src?.page ?? 0} title={item.fileName ?? "Contract"} src={`${file.data.url}#page=${src?.page ?? 1}`} className="min-h-[24rem] w-full flex-1 bg-bg-muted" />
              )
            ) : (
              <QueryState q={file} className="m-4 h-[24rem]">{null}</QueryState>
            )}
            {file.isError && <p className="px-4 pb-4 text-xs text-content-subtle">Preview unavailable. The quotes beside each field still show where values came from.</p>}
          </section>
        )}
        <div className="flex min-w-0 flex-col gap-4">
          {groups.map((g) => {
            const fs = fields.filter((f) => f.group === g), arr = ARRAYS.find((a) => a.group === g);
            const rows = arr ? item.arrays[arr.key] ?? [] : [];
            if (!fs.length && !rows.length) return null;
            return (
              <section key={g} className={cn(card, "flex flex-col gap-3 p-5")}>
                <h2 className="font-display text-sm font-medium tracking-[-0.01em] text-content-emphasis">{g}</h2>
                {fs.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {fs.map((f) => {
                      const v = item.fields[f.key], fl = flag(f, v), iss = issueOf(f.key), fid = `x-${f.key}`;
                      return (
                        <div key={f.key} className={cn("flex flex-col gap-1 rounded-xl p-2 -m-2", fl === "low" && "bg-amber-50 ring-1 ring-amber-200", fl === "missing" && "bg-red-50/70 ring-1 ring-red-200")}>
                          <label htmlFor={fid} className="flex items-center gap-1.5 text-xs font-medium text-content-subtle">
                            <ConfDot v={v} />
                            {f.label}
                            {f.required && <span className="text-content-error">*</span>}
                          </label>
                          <FieldInput id={fid} f={f} value={v?.value ?? ""} disabled={!!block || locked} invalid={!!iss || !!fl} onCommit={(x) => x !== (v?.value ?? "") && save(f.key, x || null)} />
                          <span className="flex flex-wrap items-center gap-x-3 text-[11px]">
                            {iss ? <span className={iss.level === "error" ? "text-content-error" : "text-content-warning"}>{iss.message}</span> : fl === "missing" ? <span className="text-content-error">Not found in the contract</span> : fl === "low" ? <span className="text-amber-700">Low confidence: check it</span> : null}
                            {(v?.page || v?.quote) && (
                              <button type="button" className="font-medium text-brand-700 hover:underline" onClick={() => setSrc({ page: v.page, quote: v.quote, label: f.label })}>
                                Show source{v.page ? ` · p.${v.page}` : ""}
                              </button>
                            )}
                            {fl === "low" && !block && !locked && (
                              <button type="button" className="inline-flex items-center gap-0.5 font-medium text-content-emphasis hover:underline" onClick={() => save(f.key, v?.value ?? null)}>
                                <Check className="size-3" /> Looks right
                              </button>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                {arr && rows.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h3 className="text-xs font-medium text-content-subtle">{arr.title}</h3>
                    <div className="overflow-x-auto rounded-xl border border-border-subtle">
                      <table className="w-full min-w-[520px] text-xs">
                        <caption className="sr-only">{arr.title}</caption>
                        <thead className="bg-bg-muted text-left text-content-subtle">
                          <tr>{arr.cols.map(([, l]) => <th key={l} scope="col" className="px-2 py-1.5 font-medium">{l}</th>)}<th className="w-8"><span className="sr-only">Source</span></th></tr>
                        </thead>
                        <tbody>
                          {rows.map((row, r) => {
                            const ev = Object.values(row).find((x) => x.page || x.quote);
                            return (
                              <tr key={r} className="border-t border-border-subtle">
                                {arr.cols.map(([c, l]) => (
                                  <td key={c} className="px-1 py-1">
                                    <span className="flex items-center gap-1">
                                      <ConfDot v={row[c]} />
                                      <Input aria-label={`${arr.title} ${r + 1} ${l}`} key={row[c]?.value ?? ""} defaultValue={row[c]?.value ?? ""} disabled={!!block || locked} className={cn("h-7 min-w-20 px-2 text-xs", row[c]?.confidence === "low" && row[c]?.source !== "user" && "ring-2 ring-amber-300")} onBlur={(e) => e.target.value !== (row[c]?.value ?? "") && saveArray(arr.key, rows, r, c, e.target.value)} />
                                    </span>
                                  </td>
                                ))}
                                <td className="px-1 text-center">
                                  {ev && <button type="button" aria-label={`Show source for line ${r + 1}`} className="text-brand-700 hover:text-brand-800" onClick={() => setSrc({ page: ev.page, quote: ev.quote, label: `${arr.title} ${r + 1}` })}><Quote className="size-3.5" /></button>}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
          <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-full border border-border-subtle bg-bg-default py-2 pl-5 pr-2 shadow-sm">
            <span className="text-xs text-content-subtle">{blocked && !locked ? blocked : patch.isPending ? "Saving…" : item.status === "approved" ? "Approved" : "Every field checked"}</span>
            <span className="ml-auto flex flex-wrap gap-2">
              {single && <Button variant="secondary" className="w-auto rounded-full" text="Continue in the form" disabledTooltip={blocked} loading={draft.isPending} onClick={() => void doApprove(true)} />}
              {item.status !== "approved" && <Button variant="brand" className="w-auto rounded-full" text="Approve" disabledTooltip={blocked} loading={approve.isPending && !draft.isPending} onClick={() => void doApprove(false)} />}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldInput({ id, f, value, disabled, invalid, onCommit }: { id: string; f: IntakeField; value: string; disabled: boolean; invalid: boolean; onCommit: (v: string) => void }) {
  const cls = cn("h-9 text-sm", invalid && "ring-2 ring-amber-300");
  if (f.kind === "enum" || f.kind === "bool")
    return (
      <Select id={id} value={value} disabled={disabled} className="h-9" onChange={(e) => onCommit(e.target.value)}>
        <option value="">Not set</option>
        {(f.kind === "bool" ? ["true", "false"] : f.options ?? []).map((o) => <option key={o} value={o}>{f.kind === "bool" ? (o === "true" ? "Yes" : "No") : o.replaceAll("_", " ")}</option>)}
      </Select>
    );
  return (
    <Input
      id={id} key={value} defaultValue={value} disabled={disabled} className={cls} aria-invalid={invalid || undefined}
      type={f.kind === "date" ? "date" : "text"} inputMode={f.kind === "money" || f.kind === "pct" ? "decimal" : undefined}
      onBlur={(e) => onCommit(e.target.value.trim())} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}
