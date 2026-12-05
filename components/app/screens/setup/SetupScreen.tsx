"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowDown, ArrowUpRight, MoreVertical, Pencil, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Input, Select, Textarea } from "@/components/app/atoms/Field";
import { Skeleton } from "@/components/app/atoms/Misc";
import { Banner } from "@/components/app/molecules/Cards";
import { Menu, Modal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { fmtInt } from "@/components/app/charts";
import type { ApiError } from "@/lib/api/client";
import type { SetupCollateral, SetupSeg, ThresholdRow } from "@/lib/app/adapters/module";
import { toThresholdsBody, type toSetup } from "@/lib/app/adapters/module";
import {
  downloadTemplate, useBatchCollateral, useBatchSegments, useCanReview, useDefaults, useDeleteCollateral, useDeleteSegment,
  useSaveCollateral, useSaveDefaults, useSaveSegment, useSaveThresholds, useSetup,
} from "@/lib/hooks/ecl-module";
import { Cell, EclHeader, linkCls } from "@/components/app/screens/ecl/parts";
import { TD, TH } from "@/components/app/screens/compare/CompareScreen";

type Draft = { id?: string; name: string; code: string };
const errMsg = (e: unknown) => { const a = e as ApiError; return a.fields?.name ?? a.fields?.code ?? a.message; };

function segError(s: Draft, all: SetupSeg[]) {
  const n = s.name.trim();
  if (n.length < 2) return "At least 2 characters";
  if (n.length > 100) return "100 characters at most";
  if (all.some((x) => x.id !== s.id && x.name.toLowerCase() === n.toLowerCase())) return "Another segment has this name";
  if (s.code.length > 50) return "Code is 50 characters at most";
}

export function SetupScreen() {
  const q = useSetup();
  const perm = useCanReview();
  const readOnly = !perm.can;

  if (q.isPending) return <div className="mx-auto grid max-w-[1400px] gap-3" aria-busy="true"><Skeleton className="h-9 w-64" /><Skeleton className="h-64" /><Skeleton className="h-64" /></div>;
  if (q.isError) return (
    <div className="mx-auto max-w-[1400px]">
      <EclHeader title="Setup" sub="The settings every new run starts from." actions={null} />
      <Banner tone="danger" className="mt-5" action={<Button size="sm" onClick={() => q.refetch()}>Try again</Button>}>Couldn’t load setup. {q.error.message}</Banner>
    </div>
  );
  const d = q.data;
  return (
    <div className="mx-auto max-w-[1400px] pb-28">
      <EclHeader title="Setup" sub="The settings every new run starts from. Runs keep the settings they were computed with." actions={null} />
      {perm.loading ? null : readOnly ? (
        <Banner tone="info" className="mt-5">Setup is view only for your role. Ask an owner, admin or ECL reviewer to change it.</Banner>
      ) : (
        <Banner tone="info" className="mt-5"><b>Changes apply to new runs.</b> Past runs are never recomputed. Every change is in the audit trail.</Banner>
      )}
      <Segments segs={d.segments} readOnly={readOnly} />
      <Collateral items={d.collateral} readOnly={readOnly} />
      <Thresholds rows={d.thresholds} ver={d.thresholdsVersion} history={d.thresholdHistory} readOnly={readOnly} />
      <Defaults readOnly={readOnly} />
      <Templates />
    </div>
  );
}

/* ---------- segments ---------- */
function Segments({ segs, readOnly }: { segs: SetupSeg[]; readOnly: boolean }) {
  const save = useSaveSegment();
  const del = useDeleteSegment();
  const batch = useBatchSegments();
  const [edit, setEdit] = useState<{ draft: Draft; tried?: boolean; server?: string } | null>(null);
  const [bulk, setBulk] = useState(false);
  const err = edit && (edit.server ?? (edit.tried ? segError(edit.draft, segs) : undefined));
  const busy = edit ? "Finish the row you’re editing" : undefined;

  const saveRow = () => {
    if (!edit) return;
    if (segError(edit.draft, segs)) return setEdit({ ...edit, tried: true });
    const name = edit.draft.name.trim();
    save.mutate({ id: edit.draft.id, name, code: edit.draft.code.trim() || null }, {
      onSuccess: () => { toast(`Segment ${name} saved`); setEdit(null); },
      onError: (e) => setEdit({ ...edit, server: errMsg(e) }),
    });
  };
  const editor = (isNew: boolean) => edit && (
    <tr className="bg-wash">
      <td className={cn(TD, "h-auto py-2 align-top whitespace-normal")}>
        <Input autoFocus aria-label="Segment name" aria-invalid={!!err} aria-describedby="seg-hint" value={edit.draft.name} maxLength={101}
          onChange={(ev) => setEdit({ draft: { ...edit.draft, name: ev.target.value } , tried: edit.tried })} onKeyDown={(ev) => (ev.key === "Enter" ? saveRow() : ev.key === "Escape" && setEdit(null))} />
        <p id="seg-hint" className={cn("mt-1 text-xs", err ? "text-bad" : "text-body")}>{err ?? (isNew ? "Use the name exactly as it appears in your PD file." : "Renaming keeps history. Use the name as it appears in your files.")}</p>
      </td>
      <td className={cn(TD, "h-auto py-2 align-top")}>
        {isNew ? <Input aria-label="Segment code (optional)" value={edit.draft.code} maxLength={50} placeholder="Optional" className="w-36 font-mono uppercase" onChange={(ev) => setEdit({ draft: { ...edit.draft, code: ev.target.value.toUpperCase() }, tried: edit.tried })} />
          : <span className="flex h-9 items-center font-mono text-subtle">{edit.draft.code || "-"}</span>}
      </td>
      <td className={TD} /><td className={TD} />
      <td className={cn(TD, "h-auto py-2 text-right align-top")}><span className="inline-flex gap-2"><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="primary" onClick={saveRow} loading={save.isPending}>Save row</Button></span></td>
    </tr>
  );

  return (
    <Cell className="mt-5" title="Segments" sub="How loans are grouped. Each segment gets its own transition matrix."
      right={!readOnly && <div className="flex gap-2"><Button onClick={() => setBulk(true)} disabledReason={busy}>Bulk add</Button><Button variant="primary" onClick={() => setEdit({ draft: { name: "", code: "" } })} disabledReason={busy}>Add segment <Plus className="size-3.5" /></Button></div>}>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[760px] font-ui text-sm text-ink">
          <thead><tr>{["Segment name", "Code", "Loans in last run", "Created", ""].map((h, i) => <th key={i} scope="col" className={TH}>{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
          <tbody>
            {segs.map((s) => edit?.draft.id === s.id ? <Fragment key={s.id}>{editor(false)}</Fragment> : (
              <tr key={s.id} className="hover:bg-fill">
                <th scope="row" className={cn(TD, "h-auto max-w-96 py-2.5 text-left font-normal break-words whitespace-normal")}>
                  {s.name}{!s.active && <span className="ml-2 inline-flex h-5 items-center bg-off-wash px-1.5 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Inactive</span>}
                </th>
                <td className={cn(TD, "max-w-40 truncate font-mono")} title={s.code}>{s.code || "-"}</td>
                <td className={cn(TD, "font-mono tabular-nums")}>{s.loans ? fmtInt(s.loans) : "-"}</td>
                <td className={TD}>{s.created}</td>
                <td className={cn(TD, "text-right")}>
                  {!readOnly && (
                    <span className="inline-flex gap-1">
                      <Button variant="icon" aria-label={`Rename ${s.name}`} onClick={() => setEdit({ draft: { id: s.id, name: s.name, code: s.code } })} disabled={!!edit}><Pencil strokeWidth={1.5} className="size-3.5" /></Button>
                      <Menu trigger={<Button variant="icon" aria-label={`More for ${s.name}`}><MoreVertical strokeWidth={1.5} className="size-3.5" /></Button>}
                        items={[
                          { label: s.active ? "Deactivate" : "Activate", onSelect: () => save.mutate({ id: s.id, name: s.name, isActive: !s.active }, { onSuccess: () => toast(`${s.name} ${s.active ? "deactivated" : "activated"}`), onError: (e) => toast(errMsg(e)) }) },
                          "separator",
                          { label: s.runs ? `Delete (used in ${s.runs} run${s.runs > 1 ? "s" : ""})` : "Delete", danger: true, disabled: s.runs > 0,
                            onSelect: () => del.mutate(s.id, { onSuccess: () => toast(`${s.name} deleted`), onError: (e) => toast(errMsg(e)) }) },
                        ]} />
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {edit && !edit.draft.id && editor(true)}
            {!segs.length && !edit && <tr><td colSpan={5} className="py-8 text-center text-sm text-body">No segments yet. Add the segments your PD file uses, or let the first run create them.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">{segs.length} segments · {segs.filter((s) => s.active).length} active</p>
      <BulkAdd open={bulk} onOpenChange={setBulk} title="Bulk add segments" description="One per line: name, then an optional code." placeholder={"Microfinance, MFI\nAgriculture"} pending={batch.isPending}
        parse={(l) => { const [name = "", code = ""] = l.split(",").map((x) => x.trim()); const d = { name, code: code.toUpperCase() }; return { item: d, error: segError(d, segs) }; }}
        onAdd={(items, done) => batch.mutate(items.map((x) => ({ name: x.name, code: x.code || null })), { onSuccess: () => (toast(`${items.length} segments added`), done()), onError: (e) => toast(errMsg(e)) })} />
    </Cell>
  );
}

/* ---------- collateral ---------- */
type CDraft = { id?: string; name: string; haircut: string; months: string };
function colError(c: CDraft, all: SetupCollateral[]) {
  const n = c.name.trim();
  if (n.length < 2 || n.length > 100) return "Name is 2 to 100 characters";
  if (all.some((x) => x.id !== c.id && x.name.toLowerCase() === n.toLowerCase())) return "Another type has this name";
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(c.haircut) || Number(c.haircut) > 100) return "Haircut is 0 to 100, two decimals at most";
  if (!/^\d+$/.test(c.months) || Number(c.months) > 600) return "Months to realise is a whole number, 0 to 600";
}
function Collateral({ items, readOnly }: { items: SetupCollateral[]; readOnly: boolean }) {
  const save = useSaveCollateral();
  const del = useDeleteCollateral();
  const batch = useBatchCollateral();
  const [edit, setEdit] = useState<{ draft: CDraft; tried?: boolean; server?: string } | null>(null);
  const [bulk, setBulk] = useState(false);
  const err = edit && (edit.server ?? (edit.tried ? colError(edit.draft, items) : undefined));
  const submit = () => {
    if (!edit) return;
    if (colError(edit.draft, items)) return setEdit({ ...edit, tried: true });
    const v = edit.draft;
    save.mutate({ id: v.id, name: v.name.trim(), haircut: v.haircut, timeToRealize: Number(v.months) }, {
      onSuccess: () => { toast(`${v.name.trim()} saved`); setEdit(null); },
      onError: (e) => setEdit({ ...edit, server: errMsg(e) }),
    });
  };
  const set = (k: keyof CDraft) => (e: React.ChangeEvent<HTMLInputElement>) => edit && setEdit({ draft: { ...edit.draft, [k]: e.target.value }, tried: edit.tried });

  return (
    <Cell className="mt-3" title="Collateral types" sub="Haircut and time to realise used to discount collateral in LGD."
      right={!readOnly && <div className="flex gap-2"><Button onClick={() => setBulk(true)}>Bulk add</Button><Button variant="primary" onClick={() => setEdit({ draft: { name: "", haircut: "", months: "" } })}>Add type <Plus className="size-3.5" /></Button></div>}>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[640px] font-ui text-sm text-ink">
          <thead><tr>{["Type", "Haircut", "Months to realise", ""].map((h, i) => <th key={i} scope="col" className={cn(TH, i === 1 || i === 2 ? "text-right" : "")}>{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="hover:bg-fill">
                <th scope="row" className={cn(TD, "h-auto max-w-96 py-2.5 text-left font-normal break-words whitespace-normal")}>
                  {c.name}{!c.active && <span className="ml-2 inline-flex h-5 items-center bg-off-wash px-1.5 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Inactive</span>}
                </th>
                <td className={cn(TD, "text-right font-mono tabular-nums")}>{c.haircut.toFixed(2)}%</td>
                <td className={cn(TD, "text-right font-mono tabular-nums")}>{c.months}</td>
                <td className={cn(TD, "text-right")}>
                  {!readOnly && (
                    <span className="inline-flex gap-1">
                      <Button variant="icon" aria-label={`Edit ${c.name}`} onClick={() => setEdit({ draft: { id: c.id, name: c.name, haircut: String(c.haircut), months: String(c.months) } })}><Pencil strokeWidth={1.5} className="size-3.5" /></Button>
                      <Menu trigger={<Button variant="icon" aria-label={`More for ${c.name}`}><MoreVertical strokeWidth={1.5} className="size-3.5" /></Button>}
                        items={[
                          { label: c.active ? "Deactivate" : "Activate", onSelect: () => save.mutate({ id: c.id, name: c.name, haircut: c.haircut.toFixed(2), timeToRealize: c.months, isActive: !c.active }, { onError: (e) => toast(errMsg(e)) }) },
                          "separator",
                          { label: "Delete", danger: true, onSelect: () => del.mutate(c.id, { onSuccess: () => toast(`${c.name} deleted`), onError: (e) => toast(errMsg(e)) }) },
                        ]} />
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={4} className="py-8 text-center text-sm text-body">No collateral types yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.draft.id ? "Edit collateral type" : "Add collateral type"} width={440}>
        {edit && (
          <form onSubmit={(e) => (e.preventDefault(), submit())} className="grid gap-3">
            <label className="grid gap-1 font-ui text-sm">Name<Input autoFocus value={edit.draft.name} onChange={set("name")} maxLength={100} aria-invalid={!!err} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-ui text-sm">Haircut, %<Input inputMode="decimal" value={edit.draft.haircut} onChange={set("haircut")} className="font-mono" aria-invalid={!!err} /></label>
              <label className="grid gap-1 font-ui text-sm">Months to realise<Input inputMode="numeric" value={edit.draft.months} onChange={set("months")} className="font-mono" aria-invalid={!!err} /></label>
            </div>
            {err && <p role="alert" className="font-ui text-xs text-bad">{err}</p>}
            <div className="mt-2 flex justify-end gap-2"><Button onClick={() => setEdit(null)}>Cancel</Button><Button type="submit" variant="primary" loading={save.isPending}>Save</Button></div>
          </form>
        )}
      </Modal>
      <BulkAdd open={bulk} onOpenChange={setBulk} title="Bulk add collateral types" description="One per line: name, haircut %, months to realise." placeholder={"Gold, 20, 3\nLivestock, 70, 6"} pending={batch.isPending}
        parse={(l) => { const [name = "", haircut = "", months = ""] = l.split(",").map((x) => x.trim()); const d = { name, haircut, months }; return { item: d, error: colError(d, items) }; }}
        onAdd={(rows, done) => batch.mutate(rows.map((x) => ({ name: x.name, haircut: x.haircut, timeToRealize: Number(x.months) })), { onSuccess: () => (toast(`${rows.length} collateral types added`), done()), onError: (e) => toast(errMsg(e)) })} />
    </Cell>
  );
}

/* ---------- thresholds ---------- */
const UNIT: Record<string, string> = { percent: "%", months: "months", count: "" };
function thrError(r: ThresholdRow, v: string, all: Record<string, string>) {
  const n = Number(v);
  if (v.trim() === "" || !Number.isFinite(n) || n < 0) return "Enter a number, 0 or more";
  if (r.unit === "percent" && n > 100) return "0 to 100";
  if (r.unit !== "percent" && !Number.isInteger(n)) return "Whole number";
  if (r.unit === "months" && n > 24) return "24 at most";
  const pair = r.key.endsWith("Min") ? [r.key, r.key.replace(/Min$/, "Max")] : r.key.endsWith("Max") ? [r.key.replace(/Max$/, "Min"), r.key] : null;
  if (pair && all[pair[0]] != null && all[pair[1]] != null && Number(all[pair[0]]) > Number(all[pair[1]])) return "Minimum must not exceed maximum";
}
type Setup = ReturnType<typeof toSetup>;
function Thresholds({ rows, ver, history, readOnly }: { rows: ThresholdRow[]; ver: Setup["thresholdsVersion"]; history: Setup["thresholdHistory"]; readOnly: boolean }) {
  const base = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const [draft, setDraft] = useState<Record<string, string>>({});
  const vals = { ...base, ...draft };
  const dirty = rows.filter((r) => draft[r.key] != null && Number(draft[r.key]) !== Number(base[r.key]));
  const errs = Object.fromEntries(rows.map((r) => [r.key, thrError(r, vals[r.key], vals)]));
  const invalid = Object.values(errs).some(Boolean);
  const save = useSaveThresholds();
  const groups = [...new Set(rows.map((r) => r.group))];

  return (
    <>
      <Cell className="mt-3" title="Thresholds" sub="Limits the checks use to flag items for review."
        right={<Link href="/activity?q=thresholds" className={linkCls}>Change history <ArrowUpRight className="size-3" /></Link>}>
        <fieldset disabled={readOnly} className="-mx-5 overflow-x-auto">
          <legend className="sr-only">Thresholds</legend>
          <table className="w-full min-w-[760px] font-ui text-sm text-ink">
            {groups.map((g) => (
              <tbody key={g}>
                <tr><th colSpan={3} scope="colgroup" className={cn(TH, "px-5")}>{g}</th></tr>
                {rows.filter((r) => r.group === g).map((r) => {
                  const ch = dirty.includes(r);
                  return (
                    <tr key={r.key} className={cn("border-b border-line", ch && "bg-s2-wash/40 shadow-[inset_3px_0_0_var(--color-s2)]")}>
                      <th scope="row" className="w-72 px-5 py-2.5 text-left font-normal"><span className="block">{r.label}</span><span className="block text-xs text-body">{r.description}</span></th>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-2">
                          <Input aria-label={`${r.label}${UNIT[r.unit] ? `, ${UNIT[r.unit]}` : ""}`} aria-invalid={!!errs[r.key]} inputMode="decimal" className="w-28 font-mono" value={vals[r.key]} onChange={(e) => setDraft({ ...draft, [r.key]: e.target.value })} />
                          {UNIT[r.unit] ?? r.unit}
                          {ch && <span title={`Saved value in v${ver.version}`} className="inline-flex h-5 items-center bg-s2-wash px-1.5 font-mono text-[0.66rem] tracking-[0.05em] text-s2-ink uppercase">Was {base[r.key]}</span>}
                          {!ch && Number(vals[r.key]) !== Number(r.def) && <span className="font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Default {r.def}</span>}
                        </span>
                        {errs[r.key] && <p role="alert" className="mt-1 text-xs text-bad">{errs[r.key]}</p>}
                      </td>
                      <td className="border-l border-line px-4 py-2.5 font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">Check {r.id}</td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </fieldset>
        <p className="mt-3 font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">v{ver.version} · {ver.by} · {ver.at} · <Link href="/activity?q=thresholds" className="text-blue hover:underline">Audited</Link></p>
        {history.length > 0 && (
          <details className="mt-2 font-ui text-sm">
            <summary className="cursor-pointer text-blue hover:underline">Previous versions ({history.length})</summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[640px] font-mono text-[0.72rem] text-ink tabular-nums">
                <thead><tr><th scope="col" className={TH}>Version</th><th scope="col" className={TH}>Saved by</th>{rows.map((r) => <th key={r.key} scope="col" className={TH}>{r.label}</th>)}</tr></thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.version} className="border-b border-line">
                      <td className="px-3 py-2">v{h.version}</td><td className="px-3 py-2 font-ui">{h.by} · {h.at}</td>
                      {rows.map((r) => <td key={r.key} className={cn("px-3 py-2", Number(h.values[r.key]) !== Number(base[r.key]) && "text-s2-ink")}>{h.values[r.key]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </Cell>

      {dirty.length > 0 && !readOnly && (
        <div role="region" aria-label="Unsaved changes" className="sticky bottom-0 z-20 mt-6 flex flex-wrap items-center gap-3 border border-s2/40 bg-s2-wash px-4 py-3 max-sm:-mx-4">
          <AlertTriangle aria-hidden strokeWidth={1.5} className="size-5 text-s2" />
          <div className="min-w-0 flex-1 font-ui text-sm">
            <p className="font-medium text-ink">Unsaved threshold changes · {dirty.length} field{dirty.length > 1 ? "s" : ""}</p>
            <p className="text-xs text-body">New runs use the saved values. Computed runs keep theirs.</p>
          </div>
          <Button onClick={() => setDraft({})}>Discard</Button>
          <Button variant="primary" loading={save.isPending} disabledReason={invalid ? "Fix the highlighted fields first" : undefined}
            onClick={() => save.mutate(toThresholdsBody(rows, vals), { onSuccess: () => { setDraft({}); toast("Thresholds saved. New runs use them."); }, onError: (e) => toast(errMsg(e)) })}>
            Save as v{ver.version + 1}
          </Button>
        </div>
      )}
    </>
  );
}

/* ---------- run defaults ---------- */
function Defaults({ readOnly }: { readOnly: boolean }) {
  const q = useDefaults();
  const save = useSaveDefaults();
  const [draft, setDraft] = useState<{ currency: string; reviewerId: string | null } | null>(null);
  if (q.isPending) return <Cell className="mt-3" title="Run defaults"><Skeleton className="h-9" /></Cell>;
  if (q.isError) return <Cell className="mt-3" title="Run defaults"><Banner tone="danger" action={<Button size="sm" onClick={() => q.refetch()}>Try again</Button>}>{q.error.message}</Banner></Cell>;
  const v = draft ?? { currency: q.data.currency, reviewerId: q.data.reviewerId };
  const bad = !/^[A-Za-z]{3}$/.test(v.currency);
  return (
    <Cell className="mt-3" title="Run defaults" sub="Prefilled on every new run. The preparer can change them per run.">
      <form onSubmit={(e) => (e.preventDefault(), save.mutate({ currency: v.currency.toUpperCase(), reviewerId: v.reviewerId }, { onSuccess: () => (setDraft(null), toast("Run defaults saved")), onError: (e) => toast(errMsg(e)) }))}>
        <fieldset disabled={readOnly} className="flex flex-wrap items-end gap-4">
          <label className="grid gap-1 font-ui text-sm">Currency<Input value={v.currency} maxLength={3} onChange={(e) => setDraft({ ...v, currency: e.target.value.toUpperCase() })} className="w-24 font-mono uppercase" aria-invalid={bad} /></label>
          <label className="grid min-w-60 gap-1 font-ui text-sm">Default reviewer
            <Select value={v.reviewerId ?? ""} onChange={(e) => setDraft({ ...v, reviewerId: e.target.value || null })}>
              <option value="">No default</option>
              {q.data.reviewers.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </label>
          {draft && !readOnly && <><Button onClick={() => setDraft(null)}>Discard</Button><Button type="submit" variant="primary" loading={save.isPending} disabledReason={bad ? "Currency is a 3-letter code" : undefined}>Save defaults</Button></>}
        </fieldset>
      </form>
    </Cell>
  );
}

/* ---------- templates ---------- */
function Templates() {
  return (
    <Cell className="mt-3" title="Input templates" sub="The workbook layouts the PD, LGD and EAD uploads expect.">
      <div className="flex flex-wrap gap-2">
        {["PD", "LGD", "EAD"].map((k) => <Button key={k} onClick={() => downloadTemplate(k)}>{k} template <ArrowDown aria-hidden className="size-3.5" /></Button>)}
      </div>
    </Cell>
  );
}

/* ---------- bulk add ---------- */
function BulkAdd<T>({ open, onOpenChange, title, description, placeholder, parse, onAdd, pending }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: string; placeholder: string; pending: boolean;
  parse: (line: string) => { item: T; error?: string }; onAdd: (items: T[], done: () => void) => void;
}) {
  const [text, setText] = useState("");
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const parsed = lines.map(parse);
  const bad = parsed.findIndex((p) => p.error);
  const max = lines.length > 50 ? "50 lines at most per batch" : undefined;
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} description={description} width={480}>
      <Textarea aria-label={title} rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-invalid={bad >= 0} />
      <p className={cn("mt-2 font-ui text-xs", bad >= 0 || max ? "text-bad" : "text-body")} role={bad >= 0 ? "alert" : undefined}>
        {max ?? (bad >= 0 ? `Line ${bad + 1}: ${parsed[bad].error}` : `${lines.length} line${lines.length === 1 ? "" : "s"} ready`)}
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={() => onOpenChange(false)}>Cancel</Button>
        <Button variant="primary" loading={pending} disabledReason={!lines.length ? "Add at least one line" : max ?? (bad >= 0 ? "Fix the line above" : undefined)}
          onClick={() => onAdd(parsed.map((p) => p.item), () => (setText(""), onOpenChange(false)))}>Add {lines.length || ""}</Button>
      </div>
    </Modal>
  );
}
