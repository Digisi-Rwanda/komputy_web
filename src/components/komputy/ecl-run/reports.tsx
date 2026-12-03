"use client";

import { useState } from "react";
import {
  BarChart3,
  Download,
  FileText,
  PieChart,
  ShieldCheck,
  TriangleAlert,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Pills, QueryState, card } from "@/components/komputy/ecl-run/ui";
import { fileDownload, useExports, useGenerateReport, useReportKinds } from "@/lib/ecl/reports";
import { useComputedRuns } from "@/lib/ecl/runs";
import type { EclRun as Run } from "@/lib/ecl/types";
import { date } from "@/lib/format";
import { cn } from "@/lib/utils";

const REPORTS = [
  {
    id: "stage",
    icon: BarChart3,
    name: "Stage movement",
    desc: "IFRS 7 35H style: stage summary and migration",
    twoRuns: false,
  },
  {
    id: "rollforward",
    icon: TrendingUp,
    name: "ECL roll forward",
    desc: "Opening to closing between two runs",
    twoRuns: true,
  },
  {
    id: "coverage",
    icon: PieChart,
    name: "Coverage by stage and segment",
    desc: "Exposure, ECL and coverage",
    twoRuns: false,
  },
  {
    id: "exceptions",
    icon: TriangleAlert,
    name: "Exceptions register",
    desc: "All exceptions with the action taken",
    twoRuns: false,
  },
  {
    id: "recon",
    icon: ShieldCheck,
    name: "Reconciliation certificate",
    desc: "Every check, expected vs actual",
    twoRuns: false,
  },
  {
    id: "board",
    icon: FileText,
    name: "Board pack summary",
    desc: "Executive summary",
    twoRuns: false,
  },
];
const FORMATS = ["XLSX", "CSV"];

/** R14 export dialog. */
function ExportDialog({
  report,
  runs,
  run,
  compare,
}: {
  report: (typeof REPORTS)[number];
  runs: Run[];
  run: string;
  compare: string;
}) {
  const gen = useGenerateReport();
  const [open, setOpen] = useState(false);
  const [fmt, setFmt] = useState(FORMATS[0]);
  const [from, setFrom] = useState(compare),
    [to, setTo] = useState(run);
  const label = (id: string) => runs.find((r) => r.id === id)?.name ?? id;
  const name = `${report.name}${report.twoRuns ? ` ${label(from)} to ${label(to)}` : ` · ${label(to)}`}.${fmt.toLowerCase()}`;
  const show = (o: boolean) => {
    if (o) {
      setFrom(compare);
      setTo(run);
    }
    setOpen(o);
  };
  return (
    <>
      <Button
        size="sm"
        variant="secondary"
        text="Generate"
        onClick={() => show(true)}
      />
      <Modal
        open={open}
        onOpenChange={show}
        title={`Export ${report.name}`}
        showTitle
      >
        <div className="flex flex-col gap-5 px-4 pb-4">
          {report.twoRuns && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-content-emphasis">
                From run
                <Select value={from} onChange={(e) => setFrom(e.target.value)}>
                  {runs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-content-emphasis">
                To run
                <Select value={to} onChange={(e) => setTo(e.target.value)}>
                  {runs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-content-emphasis">
              Format
            </span>
            <Pills
              label="Format"
              value={fmt}
              onChange={setFmt}
              options={FORMATS.map((f) => ({ value: f, label: f }))}
            />
          </div>
          <p className="text-xs text-content-subtle">
            Built from the run&apos;s stored results. Figures in{" "}
            {runs.find((r) => r.id === to)?.currency ?? "the run currency"};
            negatives in brackets.
          </p>
        </div>
        <div className="flex justify-end gap-2 border-t border-border-subtle bg-bg-muted px-4 py-3">
          <Button
            variant="secondary"
            size="sm"
            text="Cancel"
            className="w-fit"
            onClick={() => setOpen(false)}
          />
          <Button
            variant="brand"
            size="sm"
            text="Download"
            icon={<Download className="size-4" />}
            className="w-fit"
            loading={gen.isPending}
            onClick={() =>
              gen.mutate(
                { runId: to, kind: report.id, format: fmt.toLowerCase() as "xlsx" | "csv", compareRunId: report.twoRuns ? from : undefined },
                {
                  onSuccess: (got) => {
                    if (got) toast.success("Report ready", { description: name });
                    else toast("Still building the report", { description: "It will appear in Recent exports." });
                    setOpen(false);
                  },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          />
        </div>
      </Modal>
    </>
  );
}

/** R13 reports grid + recent exports. Draft figures until signed off. */
export function Reports() {
  const runsQ = useComputedRuns(), exportsQ = useExports(), kinds = useReportKinds();
  const computed = runsQ.data ?? [];
  const signed = computed.filter((r) => r.status === "signed-off");
  const [picked, setRun] = useState("");
  const run = picked || signed[0]?.id || computed[0]?.id || "";
  const [cmp, setCmp] = useState(true);
  const exports = exportsQ.data ?? [];
  // The API owns which kinds need two runs; icons and blurbs stay here.
  const reports = REPORTS.map((r) => ({ ...r, twoRuns: kinds.data?.find((k) => k.id === r.id)?.twoRuns ?? r.twoRuns }));
  if (runsQ.isPending || runsQ.error) return <QueryState q={runsQ} />;
  if (!computed.length)
    return (
      <p className={cn(card, "p-6 text-sm text-content-subtle")}>
        Reports become available once a run is computed.
      </p>
    );
  const isSigned = signed.some((r) => r.id === run);
  const idx = computed.findIndex((r) => r.id === run);
  const prev = computed[idx + 1];
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <Select
          aria-label="Run"
          value={run}
          onChange={(e) => setRun(e.target.value)}
          className="w-72"
        >
          {computed.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
              {r.status === "signed-off" ? " · Signed off" : ""}
            </option>
          ))}
        </Select>
        {prev && (
          <label className="flex items-center gap-2 text-sm text-content-default">
            <Switch checked={cmp} fn={setCmp} />
            Compare with {prev.name}
          </label>
        )}
      </div>
      {!isSigned && (
        <p className="flex items-center gap-2 rounded-xl border border-content-warning/20 bg-bg-warning px-4 py-3 text-sm text-content-warning">
          <TriangleAlert aria-hidden className="size-4 shrink-0" />
          This run isn&apos;t signed off yet. Exports are marked as draft
          figures until a reviewer signs it off.
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <li
            key={r.id}
            className={cn(
              card,
              "flex flex-col gap-3 p-5 transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0",
            )}
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-mint-100 text-brand-800">
              <r.icon aria-hidden className="size-4" />
            </span>
            <p className="text-sm font-medium text-content-emphasis">
              {r.name}
            </p>
            <p className="flex-1 text-xs text-content-subtle">{r.desc}</p>
            <p className="flex gap-1">
              {FORMATS.map((f) => (
                <span
                  key={f}
                  className="rounded-md border border-border-subtle px-1.5 py-0.5 font-mono text-[11px] text-content-subtle"
                >
                  {f}
                </span>
              ))}
            </p>
            <ExportDialog
              key={`${run}-${cmp}`}
              report={r}
              runs={computed}
              run={run}
              compare={cmp && prev ? prev.id : run}
            />
          </li>
        ))}
      </ul>
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
          Recent exports
        </h2>
        <ul className={cn(card, "divide-y divide-border-subtle")}>
          {exports.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-center gap-4 px-5 py-3 text-sm"
            >
              <FileText aria-hidden className="size-4 text-content-subtle" />
              <span className="min-w-0 flex-1 text-content-emphasis">
                {e.name}
              </span>
              <span className="text-xs text-content-subtle">
                {e.by ?? "Komputy"} · {date(e.at)} {e.at.slice(11, 16)}
              </span>
              <Button
                size="sm"
                variant="secondary"
                text={e.status === "ready" ? "Download again" : "Building..."}
                className="w-fit"
                disabled={e.status !== "ready"}
                onClick={() => fileDownload(e.id).catch((x: Error) => toast.error(x.message))}
              />
            </li>
          ))}
          {!exports.length && (
            <li className="px-5 py-4 text-sm text-content-subtle">
              Exports appear here. Every export is also recorded in the audit
              log.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
