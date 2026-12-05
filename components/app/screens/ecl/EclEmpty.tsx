"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  Download,
  Info,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Label, ProgressBar } from "@/components/app/atoms/Misc";
import { Halftone } from "@/components/app/molecules/Halftone";
import { downloadTemplate, useQuota, useSetupChecklist } from "@/lib/hooks/ecl-runs";
import { Cell, EclHeader, EclTabs, linkCls } from "./parts";
const GRID = "grid [&>*]:-mr-px [&>*]:-mb-px";

const NEEDS = [
  {
    tile: "PD",
    title: "Monthly staging snapshots",
    sub: "One or more files, one row per loan per month.",
    cols: ["Loan ID", "Reporting month", "Staging", "Loan amount", "Segment"],
    multi: true,
  },
  {
    tile: "LGD",
    title: "Customer collateral",
    sub: "One file per run, collateral linked to customers.",
    cols: [
      "Customer ID",
      "Loan ID",
      "Collateral type",
      "Collateral value",
      "Outstanding amount",
    ],
  },
  {
    tile: "EAD",
    title: "Loan exposures",
    sub: "One file per run, one row per loan at the reporting date.",
    cols: [
      "Loan ID",
      "Customer ID",
      "Segment",
      "Reporting date",
      "Maturity date",
      "EIR",
      "Repayment",
    ],
  },
];
export function EclEmpty() {
  const setup = useSetupChecklist();
  const quota = useQuota();
  const SETUP = setup.data ?? [];
  const ready = SETUP.filter((s) => s.done).length;
  return (
    <div className="mx-auto max-w-[1400px]">
      <EclHeader
        title="Expected Credit Loss"
        sub="No runs yet, your first provision is three workbooks away."
        actions={
          <Button variant="primary" href="/ecl/runs/new">
            New run <Plus strokeWidth={1.5} className="size-3.5" />
          </Button>
        }
      />
      <EclTabs active="/ecl" boxed />

      <div className={cn(GRID, "mt-4 grid-cols-1 xl:grid-cols-[2.2fr_1fr]")}>
        <Cell className="justify-center p-8 bg-[radial-gradient(var(--color-line)_1px,transparent_1.2px)] [background-size:14px_14px]">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <span
              aria-hidden
              className="grid size-24 shrink-0 place-items-center border border-blue bg-white text-blue"
            >
              <Calculator strokeWidth={1.25} className="size-14" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[1.75rem] leading-tight tracking-[-0.02em] text-ink">
                No ECL runs yet
              </h2>
              <p className="mt-2 max-w-lg font-ui text-[0.95rem] text-body">
                Upload PD, LGD and EAD workbooks to compute your first
                provision. Every input is checked before it runs, and every
                figure is traced to its source.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="primary" href="/ecl/runs/new">
                  New run <Plus strokeWidth={1.5} className="size-3.5" />
                </Button>
                <Button href="/ecl/get-started">Try with sample data</Button>
                <Button onClick={() => ["PD", "LGD", "EAD"].forEach((k, i) => setTimeout(() => downloadTemplate(k), i * 800))}>
                  Download templates{" "}
                  <Download strokeWidth={1.5} className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
          <Label as="p" className="mt-8 font-normal">
            Sample runs don&apos;t count towards your {quota.data?.limit == null ? "monthly runs" : `${quota.data.limit} runs / month`}
          </Label>
        </Cell>
        <Cell className="min-h-64 bg-wash">
          <p aria-hidden className="font-display text-[1.75rem] text-blue-soft">
            USD, </p>
          <p className="mt-1 font-mono text-[0.8rem] tracking-[0.06em] text-ink uppercase">
            Your total ECL will appear here
          </p>
          <Halftone
            variant="bars"
            className="mt-auto ml-auto w-full max-w-72"
          />
        </Cell>
      </div>

      <Label as="h2" className="mt-8 text-[0.8rem]">
        What you&apos;ll need
      </Label>
      <div className={cn(GRID, "mt-3 grid-cols-1 lg:grid-cols-3")}>
        {NEEDS.map((n) => (
          <Cell key={n.tile} className="p-0">
            <div className="p-4">
              <h3 className="flex items-center gap-3 font-ui text-base font-medium text-ink">
                <span className="grid h-8 min-w-8 place-items-center bg-tile px-1.5 font-mono text-[0.72rem] text-white">
                  {n.tile}
                </span>
                {n.title}
              </h3>
              <p className="mt-2 font-ui text-sm text-body">{n.sub}</p>
            </div>
            <p className="flex flex-1 gap-2 border-t border-line p-4 font-mono text-[0.66rem] leading-relaxed tracking-[0.04em] text-ink uppercase">
              <span aria-hidden className="mt-1 size-2 shrink-0 bg-line-2" />
              <span>
                <span className="sr-only">Columns: </span>
                {n.cols.join(" · ")}
              </span>
            </p>
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
              <button type="button" onClick={() => downloadTemplate(n.tile)} className={linkCls}>
                <Download strokeWidth={1.5} className="size-3.5" />
                Template<span className="sr-only"> for {n.tile}</span>
              </button>
              {n.multi && (
                <span className="font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">
                  Multi-file
                </span>
              )}
            </div>
          </Cell>
        ))}
      </div>

      <Label as="h2" className="mt-8 text-[0.8rem]">
        Set up first
      </Label>
      <Cell className="mt-3 p-0">
        {setup.isPending && <p className="px-4 py-3 font-ui text-sm text-body">Checking your setup…</p>}
        {setup.isError && <p className="px-4 py-3 font-ui text-sm text-body">Setup status didn&apos;t load. <Link href="/ecl/setup" className="text-blue underline">Open setup</Link></p>}
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          {SETUP.map((s) => (
            <li
              key={s.label}
              className="flex min-h-12 items-center gap-2.5 border-b border-line px-3 font-ui text-[0.8rem] text-ink xl:border-r xl:last:border-r-0"
            >
              <span
                role="img"
                aria-label={s.done ? "Done" : "Not done"}
                className={cn(
                  "grid size-4.5 shrink-0 place-items-center border",
                  s.done ? "border-s1 bg-s1 text-white" : "border-line-2",
                )}
              >
                {s.done && <Check strokeWidth={3} className="size-3" />}
              </span>
              <span className="flex-1">{s.label}</span>
              {s.action && (
                <Link href="/ecl/setup" className={cn(linkCls, "text-ink")}>
                  {s.action} <ArrowRight className="size-3.5" />
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-6 px-4 py-3">
          <span className="shrink-0 whitespace-nowrap font-mono text-[0.72rem] tracking-[0.05em] text-ink uppercase tabular-nums">
            {ready} / {SETUP.length} ready
          </span>
          <ProgressBar
            value={SETUP.length ? (ready / SETUP.length) * 100 : 0}
            tone="s1"
            label="Setup progress"
          />
        </div>
      </Cell>

      <div className="relative mt-8 flex flex-wrap items-center gap-4 border border-line-blue bg-wash px-5 py-4 font-ui text-sm text-ink">
        <Info aria-hidden strokeWidth={1.5} className="size-5 text-blue" />
        <p className="flex-1">
          Not sure about the format? Every check is explained in plain language
          when you upload, you can fix and re-upload as many times as you need.
        </p>
        <Link href="/ecl/get-started" className={linkCls}>
          How validation works <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
