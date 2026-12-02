import {
  stepVisuals as V,
  type HowItWorksStep,
} from "@/content/landing/how-it-works";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Download,
  Lock,
  MousePointer2,
} from "lucide-react";

// Mini Komputy screens for each "How it works" step. Decorative (the step text carries the meaning).
const panel =
  "rounded-2xl bg-pure-white shadow-[0_10px_30px_-14px_rgba(11,45,77,0.28)] ring-1 ring-navy-900/[0.06]";

function Setup() {
  const d = V.setup;
  return (
    <div className="relative w-full max-w-[300px]">
      <div className={cn(panel, "p-4")}>
        <p className="text-[13px] font-semibold text-navy-900">{d.title}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {d.chips.map((c, i) => (
            <span
              key={c}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                i === 0
                  ? "bg-navy-900 text-pure-white"
                  : "bg-mint-100 text-navy-700",
              )}
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className={cn(panel, "relative -mt-2 ml-6 flex flex-col gap-2 p-3")}>
        {d.fields.map(([k, v], i) => (
          <div
            key={k}
            className="flex items-center justify-between rounded-lg bg-mint-50 px-3 py-2"
          >
            <span className="text-[11px] font-medium text-navy-500">{k}</span>
            <span className="flex items-center gap-2 text-xs font-semibold text-navy-900">
              {v}
              <span
                className={cn(
                  "flex h-4 w-7 items-center rounded-full p-0.5",
                  i ? "bg-navy-200" : "bg-brand-500",
                )}
              >
                <span
                  className={cn(
                    "size-3 rounded-full bg-pure-white",
                    !i && "ml-auto",
                  )}
                />
              </span>
            </span>
          </div>
        ))}
      </div>
      <MousePointer2 className="absolute -bottom-3 right-10 size-5 fill-navy-900 text-pure-white" />
    </div>
  );
}

function Check_() {
  const d = V.check;
  return (
    <div className={cn(panel, "w-full max-w-[300px] p-4")}>
      <ul className="flex flex-col gap-2">
        {d.ok.map((c) => (
          <li
            key={c}
            className="flex items-center gap-2.5 text-xs text-navy-700"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-brand-500 text-pure-white">
              <Check className="size-3" strokeWidth={3.5} />
            </span>
            {c}
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
        <p className="flex items-center gap-2 text-xs font-semibold text-amber-900">
          <AlertTriangle className="size-3.5 shrink-0 text-amber-500" />
          {d.warn[0]}
        </p>
        <p className="mt-1 pl-[1.375rem] text-[11px] text-amber-800">
          {d.warn[1]}
        </p>
      </div>
    </div>
  );
}

function Approve() {
  const d = V.approve;
  const person = ([i, n, r]: readonly string[], approved: boolean) => (
    <div className="flex flex-1 flex-col items-center gap-1.5 rounded-xl bg-mint-50 px-2 py-3 text-center">
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-full text-xs font-semibold text-pure-white",
          approved ? "bg-brand-600" : "bg-navy-800",
        )}
      >
        {i}
      </span>
      <p className="text-[11px] font-semibold text-navy-900">{n}</p>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
          approved
            ? "bg-brand-500 text-pure-white"
            : "bg-navy-100 text-navy-700",
        )}
      >
        {r}
      </span>
    </div>
  );
  return (
    <div className={cn(panel, "w-full max-w-[300px] p-4")}>
      <div className="flex items-center gap-2">
        {person(d.maker, false)}
        <ArrowRight className="size-4 shrink-0 text-navy-300" />
        {person(d.checker, true)}
      </div>
      <p className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-navy-900 py-2.5 text-[11px] font-semibold text-pure-white">
        <Lock className="size-3.5" />
        {d.lock}
      </p>
    </div>
  );
}

function Report() {
  const tone = {
    PDF: "bg-navy-800",
    XLSX: "bg-brand-600",
    CSV: "bg-amber-500",
  } as const;
  return (
    <ul
      className={cn(
        panel,
        "flex w-full max-w-[300px] flex-col divide-y divide-mint-100 px-4 py-1.5",
      )}
    >
      {V.report.map(([n, t]) => (
        <li key={n} className="flex items-center gap-3 py-2.5">
          <span
            className={cn(
              "flex h-8 w-7 items-end justify-center rounded-md pb-1 text-[7px] font-bold text-pure-white",
              tone[t],
            )}
          >
            {t}
          </span>
          <span className="flex-1 text-xs font-semibold text-navy-900">
            {n}
          </span>
          <span className="flex size-7 items-center justify-center rounded-lg bg-mint-100 text-brand-700">
            <Download className="size-3.5" />
          </span>
        </li>
      ))}
    </ul>
  );
}

const screens = {
  setup: Setup,
  check: Check_,
  approve: Approve,
  report: Report,
};

/** The screen for one step. */
export function StepVisual({ step }: { step: HowItWorksStep["id"] }) {
  const Screen = screens[step];
  return <Screen />;
}
