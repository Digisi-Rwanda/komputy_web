"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { moneyFromDecimal as money, month } from "@/lib/format";
import { currentPeriod, usePeriods } from "@/lib/leases/close";
import { openUrl, reportUrl, usePortfolio, useReports, useRequestReport, type ReportKind } from "@/lib/leases/reports";
import { cn } from "@/lib/utils";
import { Card, DataGrid, num, QueryState, Waterfall } from "./lease-ui";

const PARAGRAPHS = ["53(a)", "53(b)", "53(c)", "53(e)", "53(g)", "54", "55", "56", "57", "58"];
const f2 = (v: number) => money(v.toFixed(2));

const CARDS = [
  ["rollforward", "Liability roll forward", "Opening to closing, by movement"],
  ["maturity", "Maturity analysis", "Undiscounted cash flows by band"],
  [
    "disclosure",
    "IFRS 16 disclosure pack",
    "Note 14 tables with paragraph checklist",
  ],
] as const;

/** LC-05 lease reports: roll forward, maturity, Note 14 disclosure pack. */
export function LeaseReports() {
  const [open, setOpen] = useState<string>("rollforward");
  const [ticked, setTicked] = useState<string[]>([]);
  const period = currentPeriod(usePeriods().data) ?? "";
  const pf = usePortfolio(period || undefined), files = useReports(), request = useRequestReport();
  const O = pf.data?.overview, cur = pf.data?.currency ?? "";
  /** Download the newest generated file for this kind and period, or generate one and download it when ready. */
  const get = (kind: ReportKind) => {
    const f = files.data?.find((x) => x.kind === kind && x.period === period);
    if (f) return void openUrl(reportUrl(f.id)).catch((e: Error) => toast.error(e.message));
    request.mutate({ kind, period }, { onSuccess: (ok) => void (ok || toast.info("Still generating. It will appear in the list when ready.")), onError: (e) => toast.error(e.message) });
  };
  if (!O) return <QueryState q={pf}>{null}</QueryState>;
  const M = O.maturity;
  const mTotal = M.reduce((s, [, v]) => s + num(v), 0);
  const span = `${month(O.fyFrom)} to ${month(period)}`;
  const left = PARAGRAPHS.length - ticked.length;
  const exportPack = () => get("disclosure");
  const steps = O.rollForward.map((x) => ({ ...x, value: num(x.value) }));
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {CARDS.map(([id, t, d]) => (
          <button
            key={id}
            type="button"
            aria-pressed={open === id}
            onClick={() => setOpen(id)}
            className={cn(
              "flex flex-col gap-1 rounded-[20px] bg-bg-default p-4 text-left shadow-card transition-[box-shadow,transform] motion-reduce:transition-none",
              open === id
                ? "ring-2 ring-navy-900"
                : "ring-1 ring-navy-900/5 hover:-translate-y-px hover:shadow-card-hover motion-reduce:hover:translate-y-0",
            )}
          >
            <span className="mb-1 inline-flex size-9 items-center justify-center rounded-full bg-mint-100 text-brand-800">
              <FileText aria-hidden className="size-4" />
            </span>
            <span className="text-sm font-medium text-content-emphasis">
              {t}
            </span>
            <span className="text-xs text-content-subtle">{d}</span>
          </button>
        ))}
      </div>
      {open === "rollforward" && (
        <Card
          title={`Lease liability roll forward · ${span}`}
          actions={
            <Button
              size="sm"
              variant="secondary"
              className="w-auto"
              icon={<Download className="size-4" />}
              text="Download CSV"
              loading={request.isPending}
              onClick={() => get("roll_forward")}
            />
          }
        >
          <Waterfall steps={steps} format={f2} />
        </Card>
      )}
      {open === "maturity" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Undiscounted cash flows">
            <div className="flex flex-col gap-3">
              {M.map(([band, v]) => (
                <div key={band} className="flex items-center gap-3 text-sm">
                  <span className="w-16 text-content-subtle">{band}</span>
                  <span className="h-3 flex-1 rounded-full bg-bg-muted">
                    <span
                      className="block h-full rounded-full bg-brand-600"
                      style={{ width: `${mTotal ? (num(v) / mTotal) * 100 : 0}%` }}
                    />
                  </span>
                  <span className="w-28 text-right tabular-nums">
                    {money(v)}
                  </span>
                </div>
              ))}
              <p className="text-xs text-content-subtle">
                Total {f2(mTotal)} · discounted {money(O.liability)}
              </p>
            </div>
          </Card>
          <Card title="Current / non current">
            <DataGrid
              caption="Current and non current split"
              head={["Split", cur]}
              right={[1]}
              className="[&_table]:min-w-0"
              rows={[
                ["Current", money(O.current)],
                ["Non current", money(O.nonCurrent)],
              ]}
              foot={["Total", money(O.liability)]}
            />
          </Card>
        </div>
      )}
      {open === "disclosure" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
          <Card title={`Leases note · ${span}`}>
            <div className="flex flex-col gap-4">
              <DataGrid
                caption="ROU assets by class"
                head={["Class", "Carrying amount", "Depreciation"]}
                right={[1, 2]}
                rows={O.rouByClass.map(([c, a, d]) => [c, money(a), money(d)])}
              />
              <p className="text-sm text-content-default">
                Total cash outflow for leases:{" "}
                <span className="tabular-nums font-medium text-content-emphasis">
                  {money(O.paymentsYtd)}
                </span>
              </p>
              <Button
                className="w-fit"
                icon={<Download className="size-4" />}
                text="Export disclosure pack (CSV)"
                disabledTooltip={
                  left ? `${left} paragraphs not reviewed` : undefined
                }
                loading={request.isPending}
                onClick={exportPack}
              />
            </div>
          </Card>
          <Card
            title={`IFRS 16 checklist · ${ticked.length}/${PARAGRAPHS.length}`}
            className="h-fit"
          >
            <div className="flex flex-col gap-2">
              {PARAGRAPHS.map((p) => {
                const on = ticked.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setTicked((t) =>
                        on ? t.filter((x) => x !== p) : [...t, p],
                      )
                    }
                    className="flex items-center gap-2 text-left text-sm text-content-default"
                  >
                    {on ? (
                      <CheckCircle2 className="size-4 text-brand-600" />
                    ) : (
                      <Circle className="size-4 text-content-muted" />
                    )}
                    Paragraph {p}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
