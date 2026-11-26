import { cn } from "@/lib/utils";
import type { PartnersFeatureContent } from "@/content/landing/partners-feature";

const card = "rounded-xl border border-neutral-200 bg-white shadow-[0_8px_24px_-8px_#0000001a]";
/** Staggered entrance while the slide is active; reduced motion just fades. */
const enter = "transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-opacity";

function Check({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** The five step month end close, three done, period lock pending. */
export function CloseChecklistGraphic({ steps, isActive }: { steps: PartnersFeatureContent["close"]; isActive: boolean }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <div className={cn(card, "mx-auto w-full max-w-md p-4")}>
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <div>
          <p className="text-sm font-semibold text-neutral-900">October close</p>
          <p className="text-xs text-neutral-500">Kigali entity · IFRS 16</p>
        </div>
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700">
          {done} of {steps.length}
        </span>
      </div>
      <ol className="mt-3 flex flex-col gap-1.5">
        {steps.map((s, i) => (
          <li
            key={s.label}
            className={cn(enter, "flex items-center gap-3 rounded-lg px-2 py-2", !s.done && i === done && "bg-neutral-50", isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")}
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
                s.done ? "border-violet-600 bg-violet-600 text-white" : "border-neutral-300 text-neutral-500",
              )}
            >
              {s.done ? <Check className="size-3" /> : i + 1}
            </span>
            <span className={cn("grow text-sm", s.done ? "text-neutral-500" : "font-medium text-neutral-900")}>{s.label}</span>
            {s.meta && <span className="text-xs tabular-nums text-neutral-500">{s.meta}</span>}
            {i === steps.length - 1 && (
              <svg className="size-4 text-neutral-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-label="Period lock">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Lease register with a saved view and one modification's impact preview. */
export function RegisterGraphic({ register, isActive }: { register: PartnersFeatureContent["register"]; isActive: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className={cn(card, "overflow-hidden")}>
        <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
          <p className="text-sm font-semibold text-neutral-900">Lease register</p>
          <span className="rounded-md border border-neutral-200 px-2 py-0.5 text-xs text-neutral-600">{register.view}</span>
        </div>
        <table className="w-full text-left text-xs">
          <tbody>
            {register.rows.map((r) => (
              <tr key={r.id} className={cn("border-b border-neutral-100 last:border-0", r.status === "Modified" && "bg-violet-50/60")}>
                <td className="px-4 py-2.5 font-mono text-neutral-500">{r.id}</td>
                <td className="py-2.5 text-neutral-800">{r.asset}</td>
                <td className="py-2.5 text-right tabular-nums text-neutral-800">{r.liability}</td>
                <td className="px-4 py-2.5 text-right">
                  <span className={cn("rounded-full px-1.5 py-0.5", r.status === "Modified" ? "bg-violet-100 text-violet-700" : "bg-neutral-100 text-neutral-600")}>{r.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={cn(card, enter, "absolute -bottom-6 right-4 w-56 p-3", isActive ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")} style={{ transitionDelay: "200ms" }}>
        <p className="text-xs font-medium text-neutral-500">{register.impact.label}</p>
        <div className="mt-1.5 flex items-baseline gap-2 text-sm tabular-nums">
          <span className="text-neutral-400 line-through">{register.impact.before}</span>
          <span className="font-semibold text-neutral-900">{register.impact.after}</span>
          <span className="ml-auto rounded bg-violet-100 px-1.5 text-xs font-medium text-violet-700">{register.impact.delta}</span>
        </div>
      </div>
    </div>
  );
}

/** Waterfall of the lease liability roll forward (values in millions). */
export function RollForwardGraphic({ rows, isActive }: { rows: PartnersFeatureContent["rollForward"]; isActive: boolean }) {
  const max = Math.max(...rows.map(([, v]) => Math.abs(v)));
  return (
    <div className={cn(card, "mx-auto w-full max-w-md p-4")}>
      <div className="flex items-baseline justify-between border-b border-neutral-100 pb-3">
        <p className="text-sm font-semibold text-neutral-900">Lease liability roll forward</p>
        <span className="text-xs text-neutral-500">USD millions</span>
      </div>
      <ul className="mt-3 flex flex-col gap-2.5">
        {rows.map(([label, v], i) => {
          const total = i === 0 || i === rows.length - 1;
          return (
            <li key={label} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-xs">
              <span className={cn(total ? "font-medium text-neutral-900" : "text-neutral-500")}>{label}</span>
              <span className="h-4 overflow-hidden rounded bg-neutral-100">
                <span
                  className={cn(
                    "block h-full origin-left rounded transition-transform duration-700 ease-out motion-reduce:transition-none",
                    total ? "bg-violet-600" : v < 0 ? "bg-neutral-400" : "bg-violet-300",
                  )}
                  style={{ width: `${(Math.abs(v) / max) * 100}%`, transform: `scaleX(${isActive ? 1 : 0})`, transitionDelay: `${i * 70}ms` }}
                />
              </span>
              <span className="text-right tabular-nums text-neutral-800">{v.toFixed(2)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const iconPaths = {
  close: "M4.75 9.25 7 11.75 13.25 5.25M3.75 15.25h10.5",
  register: "M2.75 3.75h12.5v10.5H2.75zM2.75 7.25h12.5M6.75 7.25v7",
  rollforward: "M3.25 14.75V10M7.083 14.75V5.25M10.917 14.75V8M14.75 14.75V3.25",
};

export function FeatureIcon({ name, className }: { name: keyof typeof iconPaths; className?: string }) {
  return (
    <svg className={className} height="18" width="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  );
}
