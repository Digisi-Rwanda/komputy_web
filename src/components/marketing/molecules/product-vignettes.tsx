import { CountUp } from "@/components/marketing/atoms/count-up";
import { Flag } from "@/components/marketing/atoms/flag";
import { productVignettes as V } from "@/content/landing/products";
import { formatAmount } from "@/lib/format-amount";
import { ArrowUpDown, Check } from "lucide-react";
import type { CSSProperties } from "react";

// Mini Komputy screens for the product cards. Decorative (the card text carries the meaning); hover effects key off
// the card's `group` class and only run with motion allowed.
const panel =
  "rounded-2xl bg-pure-white shadow-[0_10px_30px_-14px_rgba(11,45,77,0.28)] ring-1 ring-navy-900/[0.06]";

/** ECL: entity pills with flags stacked behind the group provision card. */
export function EclVignette() {
  const d = V.ecl;
  return (
    <div className="relative mx-auto flex w-full max-w-[440px] flex-col items-center pt-2">
      {d.entities.map((e, i) => (
        <div
          key={e.name}
          className={`${panel} flex h-11 items-center gap-2.5 px-3 text-[13px] font-medium text-navy-800 transition-transform duration-300 ease-out motion-safe:group-hover:[transform:translateY(var(--fan))]`}
          style={
            {
              width: `${78 + i * 8}%`,
              marginTop: i ? -14 : 0,
              zIndex: i,
              "--fan": `${(i - 2) * 6}px`,
            } as CSSProperties
          }
        >
          <Flag code={e.flag} />
          <span className="truncate">{e.name}</span>
          <span className="ml-auto shrink-0 rounded-full bg-mint-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
            {e.stage}
          </span>
        </div>
      ))}
      <div className={`${panel} relative z-10 -mt-3 w-full p-4 sm:p-5`}>
        <p className="text-xs font-medium text-navy-500">{d.label}</p>
        <CountUp
          value={d.amount}
          currency={d.currency}
          className="mt-1 block text-[clamp(1.6rem,1.1rem+1.4vw,2.25rem)] font-semibold tracking-tight text-navy-900"
        />
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-mint-100">
          {d.stages.map((s) => (
            <span
              key={s.label}
              className={s.tone}
              style={{ width: `${s.pct}%` }}
            />
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-navy-500">
          {d.stages.map((s) => (
            <span key={s.label} className="flex items-center gap-1">
              <span className={`size-1.5 rounded-full ${s.tone}`} />
              {s.label} {s.pct}%
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1 font-medium text-brand-700">
            <Check className="size-3.5" strokeWidth={2.5} />
            {d.signedBy}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Leases: payment in RWF converted to the USD liability, with the last schedule rows. */
export function LeasesVignette() {
  const d = V.leases;
  const field = (f: typeof d.from) => (
    <div className="flex h-12 items-center gap-2 rounded-xl bg-mint-50 px-3 ring-1 ring-navy-900/[0.05]">
      <span className="text-[15px] font-semibold tabular-nums text-navy-900">
        {formatAmount(f.amount, "", f.amount % 1 ? 2 : 0)}
      </span>
      <span className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-navy-700">
        <Flag code={f.flag} className="size-[18px]" />
        {f.currency}
      </span>
    </div>
  );
  return (
    <div className={`${panel} mx-auto w-full max-w-[360px] p-4 sm:p-5`}>
      <p className="mb-1.5 text-xs font-medium text-navy-500">{d.from.label}</p>
      {field(d.from)}
      <div className="relative z-10 -my-2 flex justify-center">
        <span className="flex size-9 items-center justify-center rounded-full bg-brand-700 text-pure-white ring-4 ring-pure-white transition-transform duration-500 ease-out motion-safe:group-hover:rotate-180">
          <ArrowUpDown className="size-4" />
        </span>
      </div>
      <p className="mb-1.5 text-xs font-medium text-navy-500">{d.to.label}</p>
      {field(d.to)}
      <table className="mt-4 w-full text-[11px] tabular-nums">
        <thead className="text-navy-400">
          <tr>
            <th className="pb-1 text-left font-medium">Period</th>
            <th className="pb-1 text-right font-medium">Interest</th>
            <th className="pb-1 text-right font-medium">Closing</th>
          </tr>
        </thead>
        <tbody className="text-navy-700">
          {d.rows.map((r, i) => (
            <tr
              key={r.period}
              className={
                i === d.rows.length - 1
                  ? "bg-mint-100 font-semibold text-navy-900"
                  : undefined
              }
            >
              <td className="rounded-l-md px-1 py-1">{r.period}</td>
              <td className="px-1 py-1 text-right">{r.interest}</td>
              <td className="rounded-r-md px-1 py-1 text-right">{r.closing}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-pure-white">
        <Check className="size-3" strokeWidth={3} />
        {d.status}
      </span>
    </div>
  );
}

/** Credit scoring: dashed rings around a score gauge. */
export function CreditVignette() {
  const d = V.credit;
  const arc = 2 * Math.PI * 34;
  const filled = ((d.score - 300) / 550) * arc * 0.75; // 300..850 on a 270° gauge
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[300px] items-center justify-center">
      {[100, 78, 56].map((s, i) => (
        <span
          key={s}
          className="absolute rounded-full border border-dashed border-brand-500"
          style={{ width: `${s}%`, height: `${s}%`, opacity: 0.25 + i * 0.2 }}
        />
      ))}
      <span className="absolute size-[56%] rounded-full border border-brand-400 motion-safe:animate-ring-pulse" />
      <div
        className={`${panel} relative flex size-[40%] flex-col items-center justify-center rounded-full`}
      >
        <svg
          viewBox="0 0 80 80"
          className="absolute inset-[6%] -rotate-[225deg]"
        >
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            className="stroke-mint-100"
            strokeDasharray={`${arc * 0.75} ${arc}`}
          />
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            className="stroke-brand-500"
            strokeDasharray={`${filled} ${arc}`}
          />
        </svg>
        <span className="text-[clamp(1.25rem,0.9rem+1vw,1.75rem)] font-semibold tabular-nums text-navy-900">
          {d.score}
        </span>
      </div>
      <span className="absolute bottom-[6%] rounded-full bg-pure-white px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-sm ring-1 ring-navy-900/[0.06]">
        {d.grade}
      </span>
      {d.applicants.map((a, i) => (
        <span
          key={a.initials}
          className={`${panel} absolute flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-[11px] font-medium text-navy-700 ${i ? "right-0 top-[30%]" : "left-0 top-[14%]"}`}
        >
          <span className="flex size-6 items-center justify-center rounded-full bg-navy-800 text-[10px] font-semibold text-pure-white">
            {a.initials}
          </span>
          {a.label}
        </span>
      ))}
    </div>
  );
}

/** IFRS 17: CSM roll forward rows with a mini waterfall. */
export function Ifrs17Vignette() {
  const d = V.ifrs17;
  return (
    <div
      className={`${panel} mx-auto grid w-full max-w-[460px] grid-cols-[1fr_auto] gap-5 p-4 sm:p-5`}
    >
      <div>
        <p className="text-xs font-semibold text-navy-900">{d.title}</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-[12px] tabular-nums">
          {d.rows.map((r, i) => (
            <li
              key={r.label}
              className={`flex justify-between gap-4 rounded-md px-1.5 py-1 ${i === d.rows.length - 1 ? "bg-mint-100 font-semibold text-navy-900" : "text-navy-600"}`}
            >
              <span>{r.label}</span>
              <span>{r.value}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex h-32 items-end gap-2 self-end border-b border-navy-100 pb-px">
        {d.rows.map((r, i) => (
          <span
            key={r.label}
            className={`w-5 origin-bottom rounded-t-md motion-safe:animate-bar-grow ${i === 2 ? "bg-amber-400" : i === 3 ? "bg-navy-800" : "bg-brand-500"}`}
            style={{ height: `${r.h}%`, animationDelay: `${300 + i * 90}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
