"use client";

import { CheckCircle2, FileSpreadsheet, Lock, XCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BundleButton } from "@/components/komputy/ecl-run/run-header";
import { Kv, QueryState, card } from "@/components/komputy/ecl-run/ui";
import { outputDownload, open as openLink } from "@/lib/ecl/reports";
import { useMethodology, useOutputs } from "@/lib/ecl/results";
import { inputDownload } from "@/lib/ecl/runs";
import type { EclRun as Run, Reconciliation, RunDetail, Upload } from "@/lib/ecl/types";
import { isComputed } from "@/lib/entitlements";
import { bytes, date } from "@/lib/format";
import { cn } from "@/lib/utils";

const num = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 });
/** Presigned download button (the file never passes through the API). */
function GetButton({ label, get }: { label: string; get: () => Promise<void> }) {
  return <Button size="sm" variant="secondary" icon={<Download className="size-4" />} text={label} className="w-fit"
    onClick={() => get().catch((e: Error) => toast.error(e.message))} />;
}

const empty =
  "rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-content-subtle";

/** R4 reconciliation: 7 checks, failed ones open, expandable calculations. */
export function ReconciliationTab({ run }: { run: RunDetail }) {
  if (!isComputed(run))
    return (
      <p className="rounded-xl border border-content-info/20 bg-bg-info px-4 py-3 text-sm text-content-info">
        Reconciliation runs after compute.
      </p>
    );
  // Engine reconciliation lines (expected vs actual); floats from the engine's JSON, display only.
  const checks = (Array.isArray(run.reconciliation) ? (run.reconciliation as Reconciliation) : []).map((c) => ({
    title: c.name,
    formula: c.detail,
    passed: c.passed,
    detail: [["Expected", num(c.expected)], ["Actual", num(c.actual)], ["Difference", num(c.difference)]] as [string, string][],
  }));
  const passed = checks.filter((c) => c.passed).length;
  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-center gap-2 text-base font-semibold text-content-emphasis">
        {passed === checks.length ? (
          <CheckCircle2 aria-hidden className="size-5 text-content-success" />
        ) : (
          <XCircle aria-hidden className="size-5 text-content-error" />
        )}
        {passed} of {checks.length} checks passed · tolerance 0.01
      </p>
      <Accordion
        type="multiple"
        defaultValue={checks.filter((c) => !c.passed).map((c) => c.title)}
        className={cn(card, "divide-y divide-border-subtle")}
      >
        {checks.map((c) => (
          <AccordionItem
            key={c.title}
            value={c.title}
            className="border-0 px-5"
          >
            <AccordionTrigger className="py-3.5 text-sm sm:text-sm">
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {c.passed ? (
                  <CheckCircle2
                    aria-label="Passed"
                    className="size-4 text-content-success"
                  />
                ) : (
                  <XCircle
                    aria-label="Failed"
                    className="size-4 text-content-error"
                  />
                )}
                <span className="w-48 font-medium text-content-emphasis">
                  {c.title}
                </span>
                <span className="font-mono text-xs font-normal text-content-subtle">
                  {c.formula}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              {c.detail ? (
                <dl className="grid max-w-md grid-cols-2 gap-y-1 font-mono text-xs">
                  {c.detail.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-content-subtle">{k}</dt>
                      <dd className="text-right text-content-emphasis">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-xs text-content-subtle">
                  {c.passed
                    ? "Expected equals actual within tolerance."
                    : "Difference above tolerance. See the reconciliation certificate."}
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

/** R5 inputs: three file cards + settings snapshot; immutable once signed off. */
export function InputsTab({ run, files }: { run: Run; files: Upload[] }) {
  if (!files.length) return <p className={empty}>No files uploaded yet.</p>;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-3">
        {files.map((f) => (
          <section key={f.id} className={cn(card, "flex flex-col gap-3 p-5")}>
            <p className="flex items-center gap-2 text-sm text-content-emphasis">
              <FileSpreadsheet
                aria-hidden
                className="size-4 shrink-0 text-content-success"
              />
              <span className="rounded-md border border-border-subtle px-1.5 font-mono text-xs">
                {f.kind}
              </span>
              <span className="truncate font-medium">{f.filename}</span>
            </p>
            <p className="font-mono text-xs text-content-subtle">
              {bytes(f.size)}
              {f.rows != null && ` · ${f.rows.toLocaleString("en-US")} rows`}
              {f.sheets != null && ` · ${f.sheets} sheet${f.sheets === 1 ? "" : "s"}`}
              {f.sha256 && ` · SHA ${f.sha256.slice(0, 4)}...${f.sha256.slice(-3)}`}
            </p>
            <p className="text-xs text-content-subtle">Uploaded {date(f.at)}</p>
            <div>
              {f.status === "ok" ? (
                <ToneBadge tone="positive">Validation passed</ToneBadge>
              ) : f.status === "warn" ? (
                <ToneBadge tone="warning">{`Passed with warnings${f.warningsAccepted ? " · accepted" : ""}`}</ToneBadge>
              ) : f.status === "blocking" ? (
                <ToneBadge tone="negative">Validation failed</ToneBadge>
              ) : (
                <ToneBadge tone="neutral">Not validated</ToneBadge>
              )}
            </div>
            <div className="mt-auto">
              <GetButton label="Download original" get={() => openLink(inputDownload(run.id, f.id))} />
            </div>
          </section>
        ))}
      </div>
      <section className={cn(card, "flex flex-col gap-4 p-5")}>
        <h3 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
          Run settings
        </h3>
        <Kv
          items={[
            ["Engine", run.engine],
            ["Currency", run.currency],
            [
              "Reporting date",
              run.reportingDate ? date(run.reportingDate) : "From the EAD file",
            ],
            ["Created by", run.createdBy],
          ]}
        />
      </section>
      {run.status === "signed-off" && (
        <p className="flex items-center gap-2 text-sm text-content-subtle">
          <Lock aria-hidden className="size-4" />
          Inputs are immutable for signed off runs.
        </p>
      )}
    </div>
  );
}

const FORMULAS = [
  [
    "PD: Markov transition matrix",
    "Money weighted matrix per segment, pooled and row-normalised; cure rate; S1 → S3 folded into S1 → S2; S3 absorbing; term structure Mⁿ for n = 1…299; marginal PD = (S3(n) − S3(n − 1)) / (1 − S3(n − 1)).",
  ],
  [
    "LGD: Collateral discounting",
    "Allocated = share × collateral; Discounted = Allocated × (1 − haircut) × (1 + EIR)^−years; LGW = max(0, 1 − discounted / EAD); LGD = LGW × (1 − cure rate).",
  ],
  [
    "EAD: Projection",
    "Level payment PMT; balance = max(0, bal × (1 + r/12) − pmt); EAD includes up to 3 missed payments; Stage 1 12 months, Stage 2 to maturity, Stage 3 single row.",
  ],
  ["ECL", "Σ EAD × PD × LGD × (1 + EIR/12)^−t, capped at outstanding."],
  [
    "Known limitations",
    "Stages come from the input file (no SICR model); no macroeconomic scenarios in v1.3.0.",
  ],
];

/** R6 methodology: read-only, auditor-friendly. */
export function MethodologyTab({ run }: { run: Run }) {
  const m = useMethodology(run.id);
  if (m.error) return <QueryState q={m} />;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <Accordion
        type="multiple"
        defaultValue={FORMULAS.map((f) => f[0])}
        className={cn(card, "divide-y divide-border-subtle")}
      >
        {FORMULAS.map(([t, body]) => (
          <AccordionItem key={t} value={t} className="border-0 px-5">
            <AccordionTrigger className="py-3.5 text-sm sm:text-sm">
              {t}
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <code className="block whitespace-pre-wrap rounded-lg bg-bg-muted p-3 font-mono text-xs leading-relaxed text-content-default">
                {body}
              </code>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <aside className={cn(card, "flex h-fit flex-col gap-4 p-5")}>
        <div>
          <p className="text-xs text-content-subtle">Engine</p>
          <p className="text-lg font-semibold text-content-emphasis">
            {m.data?.engine ?? run.engine}
          </p>
        </div>
        <div>
          <p className="text-xs text-content-subtle">Spec</p>
          <p className="text-sm text-content-emphasis">
            ECL Calculation Specification v1.0
          </p>
        </div>
        <div>
          <p className="text-xs text-content-subtle">Released</p>
          <p className="text-sm text-content-emphasis">{m.data?.releaseDate ? new Date(`${m.data.releaseDate}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Not recorded"}</p>
        </div>
      </aside>
    </div>
  );
}

/** R7 outputs: workbooks + bundle; empty before compute; trial watermark note. */
export function OutputsTab({ run, trial }: { run: Run; trial?: boolean }) {
  const out = useOutputs(run.id, isComputed(run));
  if (!isComputed(run))
    return (
      <p className={cn(empty, "font-mono")}>
        Outputs are generated after compute.
      </p>
    );
  if (out.isPending || out.error) return <QueryState q={out} />;
  return (
    <div className="flex flex-col gap-3">
      <ul className={cn(card, "divide-y divide-border-subtle")}>
        {!out.data.length && (
          <li className="px-5 py-4 text-sm text-content-subtle">Output workbooks are still being written. They appear here when ready.</li>
        )}
        {out.data.map(({ id, kind, filename: name, size, at }) => (
          <li
            key={id}
            className="flex flex-wrap items-center gap-4 px-5 py-3"
          >
            <FileSpreadsheet aria-hidden className="size-5 text-content-success" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-content-emphasis">
                {name}
              </span>
              <span className="block font-mono text-xs text-content-subtle">{kind}</span>
            </span>
            <span className="font-mono text-xs text-content-subtle">
              {bytes(size)} · {date(at)}
            </span>
            <GetButton label="Download" get={() => outputDownload(run.id, kind)} />
          </li>
        ))}
        <li className="flex flex-wrap items-center gap-4 rounded-b-xl bg-bg-muted px-5 py-4">
          <span className="flex-1 text-sm font-medium text-content-emphasis">
            Download everything (.zip)
          </span>
          <BundleButton run={run} variant="primary" />
        </li>
      </ul>
      {trial && (
        <p className="text-xs text-content-subtle">
          Trial runs include a TRIAL watermark on output files.
        </p>
      )}
    </div>
  );
}
