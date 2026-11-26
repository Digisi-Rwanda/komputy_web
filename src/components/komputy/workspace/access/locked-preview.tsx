import { Lock } from "lucide-react";

/** Decorative product preview: neutral placeholder bars behind a lock (AC1). */
export function LockedPreview({ url, kind }: { url: string; kind: "leases" | "ecl" | "other" }) {
  return (
    <div aria-hidden className="border-border-subtle bg-bg-default relative overflow-hidden rounded-xl border shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
      <div className="border-border-subtle bg-bg-muted flex items-center gap-2 border-b px-4 py-2.5">
        <span className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="bg-bg-emphasis size-2 rounded-full" />)}</span>
        <span className="border-border-subtle bg-bg-default text-content-subtle mx-auto rounded-md border px-3 py-0.5 font-mono text-[11px]">{url}</span>
      </div>
      <div className="grid gap-4 p-5 blur-[1px] sm:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-2.5">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex gap-3"><span className="bg-bg-emphasis h-3 w-20 rounded" /><span className="bg-bg-subtle h-3 flex-1 rounded" /><span className="bg-brand-100 h-3 w-14 rounded" /></div>)}
        </div>
        <svg viewBox="0 0 200 90" className="text-brand-200 w-full">
          {kind === "ecl" ? [30, 45, 38, 60, 52, 70].map((h, i) => <rect key={i} x={i * 33 + 4} y={90 - h} width="22" height={h} rx="3" fill="currentColor" />)
            : <polyline points="0,20 40,28 80,35 120,46 160,58 200,70" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
        </svg>
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-white/70 to-transparent">
        <span className="border-border-subtle bg-bg-default text-content-emphasis inline-flex size-12 items-center justify-center rounded-full border shadow-sm"><Lock className="size-5" /></span>
      </div>
    </div>
  );
}
