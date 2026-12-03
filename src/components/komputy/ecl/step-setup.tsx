"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { DatePicker } from "@/components/composed/date-picker/date-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CollateralSetup,
  SegmentsSetup,
  SideSheet,
  ThresholdsSetup,
} from "@/components/komputy/ecl/setup";
import { WizardShell } from "@/components/komputy/ecl/wizard-shell";
import { useCreateRun, useEclAccess } from "@/lib/ecl/runs";
import { useSetup } from "@/lib/ecl/setup";
import { setLocal as setDraft, useDraft } from "@/lib/ecl/wizard";
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const notMonthEnd = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getDate() !== 1;
const CURRENCIES = [
  ["USD", "US dollar"],
  ["RWF", "Rwandan franc"],
  ["KES", "Kenyan shilling"],
  ["UGX", "Ugandan shilling"],
  ["TZS", "Tanzanian shilling"],
  ["EUR", "Euro"],
];

const Field = ({
  id,
  label,
  help,
  optional,
  className,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
    <Label htmlFor={id}>
      {label}
      {optional && (
        <span className="ml-1 font-normal text-content-subtle">(optional)</span>
      )}
    </Label>
    {children}
    {help && <p className="text-xs text-content-subtle">{help}</p>}
  </div>
);

function UseCard({
  title,
  value,
  editor,
}: {
  title: string;
  value: string;
  editor: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
      <p className="text-sm font-medium text-content-emphasis">{title}</p>
      <p className="flex-1 text-xs text-content-subtle">{value}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-fit items-center gap-1 text-xs text-brand-600 hover:underline"
      >
        Edit in Setup
        <ExternalLink aria-hidden className="size-3" />
      </button>
      <SideSheet
        open={open}
        onOpenChange={setOpen}
        title={`Edit ${title.toLowerCase()}`}
        wide
      >
        {editor}
      </SideSheet>
    </div>
  );
}

/** Step 1: run settings and what this run will use (edit in a side drawer without leaving the wizard). */
export function StepSetup() {
  const setup = useSetup().data;
  const seg = (setup?.segments ?? []).filter((s) => s.active),
    col = setup?.collateral ?? [],
    th = setup?.thresholds.rows ?? [];
  const d = useDraft(),
    router = useRouter();
  const create = useCreateRun();
  const { canPrepare, canReview } = useEclAccess();
  const [busy, start] = useTransition();
  const next = () =>
    start(async () => {
      if (d.runId) {
        router.push(`/ecl/runs/new/pd?run=${d.runId}`);
        return;
      }
      try {
        const r = await create.mutateAsync({
          name: d.name.trim() || "Untitled run",
          description: d.description?.trim() || null,
          reportingDate: d.reportingDate || null,
          currency: d.currency,
        });
        router.push(`/ecl/runs/new/pd?run=${r.id}`);
      } catch (e) {
        toast.error((e as Error).message);
      }
    });
  return (
    <WizardShell
      step={1}
      footer={
        <Button
          variant="brand"
          size="sm"
          className="w-fit"
          loading={busy}
          disabled={!d.name.trim()}
          disabledTooltip={!canPrepare ? "You need the ECL analyst role to create runs" : undefined}
          onClick={next}
          right={<ArrowRight className="size-4" />}
          text={d.runId ? "Continue to PD data" : "Create run and continue"}
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-content-emphasis">
              Run settings
            </h2>
            <div className="grid gap-5 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-6 sm:grid-cols-2">
              <Field id="ws-name" label="Run name" className="sm:col-span-2">
                <Input
                  id="ws-name"
                  value={d.name}
                  maxLength={200}
                  disabled={Boolean(d.runId)}
                  onChange={(e) => setDraft({ name: e.target.value })}
                />
              </Field>
              <Field
                id="ws-date"
                label="Reporting date"
                help={
                  d.reportingDate
                    ? "Exposure rows with another Reporting Date are excluded."
                    : "Leave empty to use the EAD file's reporting date. Month ends only."
                }
              >
                <DatePicker
                  id="ws-date"
                  value={
                    d.reportingDate
                      ? new Date(`${d.reportingDate.slice(0, 10)}T00:00:00`)
                      : null
                  }
                  placeholder="From the EAD file"
                  disabled={Boolean(d.runId)}
                  disabledDays={notMonthEnd}
                  onChange={(v) => setDraft({ reportingDate: v ? iso(v) : "" })}
                />
              </Field>
              <Field id="ws-cur" label="Currency">
                <Select
                  id="ws-cur"
                  value={d.currency}
                  disabled={Boolean(d.runId)}
                  onChange={(e) => setDraft({ currency: e.target.value })}
                >
                  {CURRENCIES.map(([c, n]) => (
                    <option key={c} value={c}>
                      {c} · {n}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                id="ws-engine"
                label="Engine version"
                help="The workspace default (set by Komputy)."
              >
                <Select id="ws-engine" value={d.engine} disabled>
                  <option value={d.engine}>{d.engine}</option>
                </Select>
              </Field>
              <Field
                id="ws-desc"
                label="Description"
                optional
                className="sm:col-span-2"
              >
                <Textarea
                  id="ws-desc"
                  value={d.description}
                  maxLength={500}
                  onChange={(e) => setDraft({ description: e.target.value })}
                  placeholder="Month end provision for the board pack."
                />
              </Field>
            </div>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-content-emphasis">
              What this run will use
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              <UseCard
                title="Segments"
                value={
                  seg.length
                    ? `${seg.length} active · ${seg.map((s) => s.name).join(", ")}`
                    : "Detected from your PD file"
                }
                editor={<SegmentsSetup canEdit={canReview} />}
              />
              <UseCard
                title="Collateral types"
                value={
                  col.length
                    ? `${col.length} · ${col.map((c) => `${c.name} ${+c.haircut} %`).join(", ")}`
                    : "None yet: add the types in your collateral sheet"
                }
                editor={<CollateralSetup canEdit={canReview} />}
              />
              <UseCard
                title="Validation thresholds"
                value={
                  th.length >= 2
                    ? `${th[0].label} ${th[0].value} · ${th[1].label.toLowerCase()} ${Number(th[1].value).toLocaleString("en-US")}`
                    : "Platform defaults"
                }
                editor={<ThresholdsSetup canEdit={canReview} />}
              />
            </div>
          </section>
        </div>
        <aside className="flex h-fit flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
          <p className="text-sm font-medium text-content-emphasis">
            Before you start
          </p>
          {[
            "PD workbook: monthly staging history",
            "LGD workbook: customer collateral",
            "EAD workbook: loan exposures at the reporting date",
          ].map((t) => (
            <p key={t} className="flex gap-2 text-sm text-content-subtle">
              <Check
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-brand-600"
              />
              {t}
            </p>
          ))}
          <Link
            href="/ecl/setup/templates"
            className="text-sm text-brand-600 hover:underline"
          >
            Download templates
          </Link>
        </aside>
      </div>
    </WizardShell>
  );
}
