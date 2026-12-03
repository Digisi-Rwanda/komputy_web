"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Check, Download, FileSpreadsheet, Lock, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { Switch } from "@/components/ui/switch";
import { Tooltip } from "@/components/ui/tooltip";
import { SERVICE_PAGES, type LiveServicePage } from "@/data/services";
import { showCode } from "@/lib/code";
import { useEclAccess } from "@/lib/ecl/runs";
import { templateDownload, useDefaults, useSaveCollateral, useSaveDefaults, useSaveSegment, useSaveThresholds, useSetup } from "@/lib/ecl/setup";
import { open as openLink } from "@/lib/ecl/reports";
import type { SetupCollateral, SetupSegment } from "@/lib/ecl/types";
import { date } from "@/lib/format";

type Segment = Pick<SetupSegment, "name" | "active" | "loans" | "source" | "updated"> & { id?: string; runsCount?: number };
type CollateralType = { id?: string; name: string; haircut: number; months: number; active: boolean; used: number | null };
type Threshold = { id: string; key: string; label: string; description: string; value: number; def: number; unit: string; group: string };

/** Loading / error frame for the setup editors (reads GET /ecl/setup once, shared by every tab and the wizard drawers). */
function useSetupData() {
  const q = useSetup();
  const gate = q.isPending ? <div className="h-64 animate-pulse rounded-xl bg-bg-subtle" /> : q.error ? <Banner variant="error" title={q.error.message} /> : null;
  return { data: q.data, gate };
}
/** API rows → editor rows. Haircut arrives as a percent string ("35.00"); editors work in fractions. */
export const toCollateral = (c: SetupCollateral): CollateralType => ({ id: c.id, name: c.name, haircut: Number(c.haircut) / 100, months: c.timeToRealize, active: c.isActive, used: c.usedLastRun == null ? null : Number(c.usedLastRun) });

const Intro = ({ children }: { children: ReactNode }) => (
  <p className="max-w-3xl text-sm text-content-subtle">{children}</p>
);
const th = "h-10 px-4 text-left text-xs font-medium text-content-subtle";
const Field = ({
  id,
  label,
  error,
  help,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  help?: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {error ? (
      <p className="text-xs text-content-error">{error}</p>
    ) : (
      help && <p className="text-xs text-content-subtle">{help}</p>
    )}
  </div>
);

/** Right-hand drawer with title, body and footer. */
export function SideSheet({
  open,
  onOpenChange,
  title,
  footer,
  children,
  wide,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  footer?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      contentProps={
        wide
          ? { style: { "--sheet-width": "760px" } as React.CSSProperties }
          : undefined
      }
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
        <Sheet.Title className="text-base font-semibold text-content-emphasis">
          {title}
        </Sheet.Title>
        <Sheet.Close asChild>
          <button
            type="button"
            aria-label="Close"
            className="rounded-md p-1 text-content-subtle hover:bg-bg-muted"
          >
            <X className="size-4" />
          </button>
        </Sheet.Close>
      </div>
      <div className="flex-1 overflow-y-auto p-5">{children}</div>
      {footer && (
        <div className="flex justify-end gap-2 border-t border-border-subtle px-5 py-3">
          {footer}
        </div>
      )}
    </Sheet>
  );
}

/** Sticky bar shown while there are unsaved changes. */
export function SaveBar({
  changes,
  onDiscard,
  onSave,
  saveLabel = "Save changes",
  note,
}: {
  changes: number;
  onDiscard: () => void;
  onSave: () => void;
  saveLabel?: string;
  note?: string;
}) {
  if (!changes) return null;
  return (
    <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-2xl bg-bg-default/80 ring-1 ring-navy-900/5 py-2 pl-5 pr-2 shadow-pop backdrop-blur">
      <span className="text-sm text-content-emphasis">
        {changes} unsaved {changes === 1 ? "change" : "changes"}
      </span>
      {note && <span className="text-xs text-content-subtle">{note}</span>}
      <span className="ml-auto flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          text="Discard"
          onClick={onDiscard}
        />
        <Button
          variant="brand"
          size="sm"
          className="w-fit"
          text={saveLabel}
          onClick={onSave}
        />
      </span>
    </div>
  );
}

const Table = ({
  caption,
  head,
  children,
}: {
  caption: string;
  head: string[];
  children: ReactNode;
}) => (
  <div className="relative overflow-x-auto rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
    <table className="w-full min-w-[640px] text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-border-subtle bg-bg-muted">
          {head.map((h, i) => (
            <th key={i} scope="col" className={th}>
              {h || <span className="sr-only">Actions</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border-subtle">{children}</tbody>
    </table>
  </div>
);

/** Segments: table + edit drawer with rename warning. */
export function SegmentsSetup({ canEdit = true }: { canEdit?: boolean }) {
  const { data, gate } = useSetupData();
  const saveSeg = useSaveSegment();
  const rows: Segment[] = data?.segments ?? [];
  const [edit, setEdit] = useState<Segment | null>(null);
  const [draft, setDraft] = useState<Segment | null>(null);
  const open = (s: Segment | null) => {
    setEdit(s);
    setDraft(
      s ?? {
        name: "",
        active: true,
        loans: 0,
        source: "manual",
        updated: new Date().toISOString().slice(0, 10),
      },
    );
  };
  const nameErr = !draft
    ? undefined
    : draft.name.trim().length < 2
      ? "Enter a name (2+ characters)."
      : rows.some(
            (r) =>
              r !== edit &&
              r.name.toLowerCase() === draft.name.trim().toLowerCase(),
          )
        ? "A segment with this name exists."
        : undefined;
  const save = () =>
    saveSeg.mutate(
      { id: edit?.id, name: draft!.name.trim(), isActive: edit ? draft!.active : undefined },
      {
        onSuccess: () => {
          toast.success(edit ? "Segment saved" : "Segment added", {
            description: "Applies to new runs. Past runs are not affected.",
          });
          setDraft(null);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  if (gate) return gate;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Intro>
          Segments group loans for PD transition matrices. Names must match the
          SEGMENT column in your PD file. Segments found in your data are added
          automatically.
        </Intro>
        {canEdit && (
          <Button
            variant="secondary"
            size="sm"
            className="w-fit"
            icon={<Plus className="size-4" />}
            text="Add segment"
            onClick={() => open(null)}
          />
        )}
      </div>
      <Table
        caption="Segments"
        head={["Name", "Status", "Used in runs", "Source", "Added", ""]}
      >
        {rows.map((s) => (
          <tr key={s.name} className="hover:bg-bg-muted/50">
            <td className="px-4 py-3 text-content-emphasis">{s.name}</td>
            <td className="px-4">
              <ToneBadge tone={s.active ? "positive" : "neutral"}>
                {s.active ? "Active" : "Inactive"}
              </ToneBadge>
            </td>
            <td className="px-4 tabular-nums">
              {(s.runsCount ?? 0).toLocaleString("en-US")}
            </td>
            <td className="px-4">
              {s.source === "data" ? (
                <ToneBadge tone="info">From data</ToneBadge>
              ) : (
                <span className="text-content-subtle">Manual</span>
              )}
            </td>
            <td className="px-4 text-xs text-content-subtle">
              {date(s.updated)}
            </td>
            <td className="px-4 text-right">
              {canEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-auto w-fit"
                  text="Edit"
                  onClick={() => open(s)}
                />
              )}
            </td>
          </tr>
        ))}
      </Table>
      <SideSheet
        open={draft !== null}
        onOpenChange={(v) => !v && setDraft(null)}
        title={edit ? `Edit segment · ${edit.name}` : "Add segment"}
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              text="Discard"
              onClick={() => setDraft(null)}
            />
            <Button
              variant="brand"
              size="sm"
              className="w-fit"
              text="Save"
              disabled={Boolean(nameErr)}
              loading={saveSeg.isPending}
              onClick={save}
            />
          </>
        }
      >
        {draft && (
          <div className="flex flex-col gap-5">
            <Field id="seg-name" label="Name" error={nameErr}>
              <Input
                id="seg-name"
                value={draft.name}
                maxLength={100}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            {edit && (
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-content-emphasis">Active</p>
                  <p className="text-xs text-content-subtle">
                    Inactive segments are ignored in new runs.
                  </p>
                </div>
                <Switch
                  aria-label="Active"
                  checked={draft.active}
                  fn={(v: boolean) => setDraft({ ...draft, active: v })}
                />
              </div>
            )}
            {edit && draft.name !== edit.name && (
              <Banner
                variant="warning"
                title="Renaming changes how future PD files are matched. Past runs are not affected."
              />
            )}
          </div>
        )}
      </SideSheet>
    </div>
  );
}

/** Collateral types with inline edit; haircut in percent with a guard for fractions ("0.5" means 50 %?). */
export function CollateralSetup({ canEdit = true }: { canEdit?: boolean }) {
  const { data, gate } = useSetupData();
  const saveCol = useSaveCollateral();
  const rows = (data?.collateral ?? []).map(toCollateral);
  const [adding, setAdding] = useState(false),
    [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [h, setH] = useState(""),
    [m, setM] = useState(""),
    [act, setAct] = useState(true);
  const pct = Number(h);
  const guard =
    h !== "" && pct > 0 && pct < 1
      ? `Did you mean ${Math.round(pct * 100)} %?`
      : undefined;
  const invalid =
    h === "" ||
    Number.isNaN(pct) ||
    pct < 0 ||
    pct > 100 ||
    m === "" ||
    Number(m) < 0 ||
    !Number.isInteger(Number(m));
  const start = (c: CollateralType) => {
    setEditing(c.id ?? c.name);
    setH(String(+(c.haircut * 100).toFixed(2)));
    setM(String(c.months));
    setAct(c.active);
  };
  const cancel = () => {
    setEditing(null);
    setAdding(false);
    setName("");
  };
  const save = () => {
    const cur = rows.find((c) => c.id === editing);
    saveCol.mutate(
      { id: adding ? undefined : cur?.id, name: adding ? name.trim() : cur!.name, haircut: pct.toFixed(2), timeToRealize: Number(m), isActive: adding ? undefined : act },
      {
        onSuccess: () => {
          toast.success(adding ? `${name.trim()} added` : `${cur?.name} updated`);
          cancel();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };
  if (gate) return gate;
  const all: CollateralType[] = [
    ...rows,
    ...(adding ? [{ id: "__new", name: "__new", haircut: 0, months: 0, active: true, used: null }] : []),
  ];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Intro>
            Haircut and time to realise discount each collateral type in LGD.
            Column names must match the collateral sheet.
          </Intro>
          {canEdit && !adding && (
            <Button
              variant="secondary"
              size="sm"
              className="w-fit"
              icon={<Plus className="size-4" />}
              text="Add collateral type"
              onClick={() => {
                setAdding(true);
                setEditing("__new");
                setH("0");
                setM("12");
              }}
            />
          )}
        </div>
        <Table
          caption="Collateral types"
          head={[
            "Collateral type",
            "Haircut",
            "Time to realise",
            "Used in last run",
            "Status",
            "",
          ]}
        >
          {all.map((c) =>
            editing === c.id ? (
              <tr key={c.id} className="bg-bg-muted/60">
                <td className="px-4 py-3">
                  {c.name === "__new" ? (
                    <Input
                      aria-label="Collateral type name"
                      value={name}
                      maxLength={100}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Property"
                    />
                  ) : (
                    <span className="text-content-emphasis">{c.name}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="w-28">
                    <Input
                      aria-label="Haircut percent"
                      inputMode="decimal"
                      value={h}
                      onChange={(e) => setH(e.target.value)}
                    />
                    {guard && (
                      <button
                        type="button"
                        onClick={() => setH(String(Math.round(pct * 100)))}
                        className="mt-1 text-xs text-content-warning underline"
                      >
                        {guard}
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="w-28">
                    <Input
                      aria-label="Months to realise"
                      inputMode="numeric"
                      value={m}
                      onChange={(e) => setM(e.target.value)}
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-content-subtle tabular-nums">{c.used == null ? "None" : c.used.toLocaleString("en-US", { maximumFractionDigits: 0 })}</td>
                <td className="px-4 py-3">
                  {c.name === "__new" ? <ToneBadge tone="positive">Active</ToneBadge> : <Switch aria-label="Active" checked={act} fn={(v: boolean) => setAct(v)} />}
                </td>
                <td className="px-4 py-3">
                  <span className="flex justify-end gap-1">
                    <button
                      type="button"
                      aria-label="Save"
                      disabled={
                        invalid ||
                        saveCol.isPending ||
                        (c.name === "__new" && name.trim().length < 2)
                      }
                      onClick={save}
                      className="flex size-8 items-center justify-center rounded-md border border-border-subtle bg-bg-default hover:bg-bg-muted disabled:opacity-40"
                    >
                      <Check className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel"
                      onClick={cancel}
                      className="flex size-8 items-center justify-center rounded-md hover:bg-bg-muted"
                    >
                      <X className="size-4" />
                    </button>
                  </span>
                </td>
              </tr>
            ) : (
              <tr key={c.id} className="hover:bg-bg-muted/50">
                <td className="px-4 py-3 text-content-emphasis">{c.name}</td>
                <td className="px-4 tabular-nums">
                  {Math.round(c.haircut * 100)} %
                </td>
                <td className="px-4 tabular-nums">{c.months} months</td>
                <td className="px-4 tabular-nums">{c.used == null ? "None" : c.used.toLocaleString("en-US", { maximumFractionDigits: 0 })}</td>
                <td className="px-4">
                  <ToneBadge tone={c.active ? "positive" : "neutral"}>
                    {c.active ? "Active" : "Inactive"}
                  </ToneBadge>
                </td>
                <td className="px-4 text-right">
                  {canEdit && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="ml-auto w-fit"
                      text="Edit"
                      onClick={() => start(c)}
                    />
                  )}
                </td>
              </tr>
            ),
          )}
        </Table>
      </div>
      <aside className="flex h-fit flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
        <p className="text-sm font-medium text-content-emphasis">
          How it&apos;s used
        </p>
        <code className="rounded-md bg-bg-muted p-3 font-mono text-xs leading-relaxed text-content-default">
          Discounted = Allocated × (1 - haircut) × (1 + EIR)^(-years)
        </code>
        <p className="text-xs text-content-subtle">
          Years = time to realise ÷ 12. Discounted collateral reduces LGD.
        </p>
      </aside>
    </div>
  );
}

const fmtT = (t: Threshold, v: number) =>
  t.unit === "percent"
    ? `${+(v * 100).toFixed(1)} %`
    : t.unit === "months"
      ? `${v} months`
      : v.toLocaleString("en-US");

/** Validation thresholds: per-rule input with default, Modified badge, Reset; sticky save bar. */
export function ThresholdsSetup({ canEdit = true }: { canEdit?: boolean }) {
  const { data, gate } = useSetupData();
  if (gate || !data) return gate;
  return <ThresholdsEditor key={data.thresholds.updatedAt ?? ""} canEdit={canEdit}
    initial={data.thresholds.rows.map((r) => ({ ...r, value: Number(r.value), def: Number(r.def) }))} />;
}

function ThresholdsEditor({ initial, canEdit }: { initial: Threshold[]; canEdit: boolean }) {
  const saveT = useSaveThresholds();
  const [saved, setSaved] = useState(initial);
  const [vals, setVals] = useState(initial);
  const changes = vals.filter((v, i) => v.value !== saved[i].value).length;
  const groups = [...new Set(vals.map((t) => t.group))];
  const set = (i: number, value: number) =>
    setVals((a) => a.map((x, j) => (j === i ? { ...x, value } : x)));
  return (
    <div className="flex flex-col gap-5">
      <Intro>
        These rules decide when PD data passes validation. Changes apply to new
        validations only.
      </Intro>
      {groups.map((g) => (
        <section
          key={g}
          className="rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5"
        >
          <h2 className="border-b border-border-subtle px-5 py-3 text-sm font-medium text-content-emphasis">
            {g}
          </h2>
          <ul className="divide-y divide-border-subtle">
            {vals
              .filter((t) => t.group === g)
              .map((t) => {
                const i = vals.indexOf(t),
                  modified = t.value !== t.def,
                  scale = t.unit === "percent" ? 100 : 1;
                return (
                  <li
                    key={t.id}
                    className="grid items-center gap-3 px-5 py-4 md:grid-cols-[1fr_160px_auto]"
                  >
                    <div>
                      <p className="flex flex-wrap items-center gap-2 text-sm text-content-emphasis">
                        <span className="font-mono text-xs text-content-subtle">
                          {showCode(t.id)}
                        </span>
                        {t.label}
                        {modified && (
                          <ToneBadge tone="warning">Modified</ToneBadge>
                        )}
                      </p>
                      <p className="text-xs text-content-subtle">
                        {t.description}
                      </p>
                    </div>
                    <div className="relative">
                      <Input
                        aria-label={t.label}
                        type="number"
                        min={0}
                        step={t.unit === "percent" ? 0.1 : 1}
                        disabled={!canEdit}
                        value={+(t.value * scale).toFixed(2)}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (e.target.value !== "" && v >= 0)
                            set(i, v / scale);
                        }}
                        className="pr-10"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-content-subtle">
                        {t.unit === "percent"
                          ? "%"
                          : t.unit === "months"
                            ? "mo"
                            : ""}
                      </span>
                    </div>
                    <span className="flex items-center gap-2">
                      <StatusBadge variant="neutral" icon={null}>
                        Default {fmtT(t, t.def)}
                      </StatusBadge>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-fit"
                        text="Reset"
                        disabled={!modified}
                        onClick={() => set(i, t.def)}
                      />
                    </span>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      {canEdit && (
        <SaveBar
          changes={changes}
          saveLabel="Save thresholds"
          note="Changes are audited."
          onDiscard={() => setVals(saved)}
          onSave={() =>
            saveT.mutate(
              // config values, not money: rates go as strings, counts as integers
              Object.fromEntries(vals.map((t) => [t.key, t.unit === "percent" ? String(+t.value.toFixed(6)) : Math.round(t.value)])),
              {
                onSuccess: () => {
                  setSaved(vals);
                  toast.success("Thresholds saved", {
                    description: "Applies to new validations.",
                  });
                },
                onError: (e) => toast.error(e.message),
              },
            )
          }
        />
      )}
    </div>
  );
}

/** Templates and defaults. Engine pin is admin only. */
export function TemplatesSetup({ admin = true }: { admin?: boolean }) {
  const files = (SERVICE_PAGES.ecl as LiveServicePage).inputs;
  const defs = useDefaults(), save = useSaveDefaults();
  const init = { currency: defs.data?.currency ?? "USD", reviewer: defs.data?.reviewerId ?? "" };
  const [edit, setV] = useState<typeof init | null>(null);
  const v = edit ?? init;
  const changes = (Object.keys(init) as (keyof typeof init)[]).filter(
    (k) => v[k] !== init[k],
  ).length;
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-medium text-content-emphasis">Templates</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {files.map((f) => (
            <div
              key={f.name}
              className="flex flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-bg-success text-content-success">
                <FileSpreadsheet className="size-5" />
              </span>
              <p className="text-sm text-content-emphasis">
                {f.name.replace("workbook", "template")}
              </p>
              <p className="text-xs text-content-subtle">
                {f.columns.filter((c) => c.required).length} required columns
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openLink(templateDownload(f.name.split(" ")[0])).catch((e: Error) => toast.error(e.message))}
                  className="inline-flex h-8 items-center gap-2 rounded-lg border border-border-subtle px-2.5 text-sm text-content-emphasis hover:bg-bg-muted"
                >
                  <Download className="size-4" />
                  Download
                </button>
                <Link
                  href="/contact?topic=support"
                  className="text-xs text-brand-600 hover:underline"
                >
                  View column guide
                </Link>
              </div>
              <p className="font-mono text-[11px] text-content-muted">
                Updated for engine v1.3.0
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-6 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-6 md:grid-cols-[240px_1fr]">
        <div>
          <h2 className="text-sm font-medium text-content-emphasis">
            Defaults
          </h2>
          <p className="mt-1 text-xs text-content-subtle">
            Prefilled on every new run.
          </p>
        </div>
        <div className="flex max-w-md flex-col gap-5">
          <Field id="def-cur" label="Default currency">
            <Select
              id="def-cur"
              value={v.currency}
              onChange={(e) => setV({ ...v, currency: e.target.value })}
            >
              {[...new Set(["USD", "RWF", "KES", "UGX", "EUR", v.currency])].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-content-emphasis">
              Engine version
            </span>
            <Tooltip
              content={
                admin
                  ? "Pinned by your workspace"
                  : "Only administrators can change the engine pin"
              }
            >
              <span className="flex h-10 items-center gap-2 rounded-md border border-border-subtle bg-bg-muted px-3 text-sm text-content-default">
                <Lock aria-hidden className="size-4 text-content-subtle" />
                <span className="font-mono">v1.3.0</span> · pinned by workspace
              </span>
            </Tooltip>
            <span className="text-xs text-content-subtle">
              New engine versions are opt in. Pinned runs stay reproducible.
            </span>
          </div>
          <Field id="def-rev" label="Default reviewer">
            <Select
              id="def-rev"
              value={v.reviewer}
              onChange={(e) => setV({ ...v, reviewer: e.target.value })}
            >
              <option value="">No default (pick on submit)</option>
              {(defs.data?.reviewers ?? []).map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </Select>
          </Field>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-content-emphasis">Self-approval</p>
              <p className="text-xs text-content-subtle">
                Allowed only for single user workspaces.
              </p>
            </div>
            <Switch aria-label="Self-approval" checked={false} disabled />
          </div>
        </div>
      </section>
      <SaveBar
        changes={changes}
        onDiscard={() => setV(null)}
        onSave={() =>
          save.mutate(
            { currency: v.currency, reviewerId: v.reviewer || null },
            { onSuccess: () => { setV(null); toast.success("Defaults saved"); }, onError: (e) => toast.error(e.message) },
          )
        }
      />
    </div>
  );
}


/** Setup page tab; writes need ecl.review (reviewers and workspace admins). */
export function SetupTab({ tab }: { tab: string }) {
  const { canReview, admin } = useEclAccess();
  if (tab === "segments") return <SegmentsSetup canEdit={canReview} />;
  if (tab === "collateral") return <CollateralSetup canEdit={canReview} />;
  if (tab === "thresholds") return <ThresholdsSetup canEdit={canReview} />;
  return <TemplatesSetup admin={admin} />;
}
