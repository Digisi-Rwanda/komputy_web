import type { LogoWallQuote } from "@/content/landing/logo-wall";

/** Floating customer quote shown when hovering a logo with a case study. */
export function QuoteCard({ quote, name, avatar, role, company }: LogoWallQuote) {
  return (
    <div className="flex w-[400px] max-w-[calc(100vw-32px)] flex-col gap-4 rounded-2xl bg-white px-7 py-5 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_4px_-1px_rgba(0,0,0,0.04),0_8px_12px_0_rgba(0,0,0,0.06)]">
      <p className="font-rowan text-pretty text-lg leading-[1.4] tracking-[-0.02em] text-neutral-800 [text-indent:-0.45em]">
        “{quote}”
      </p>
      <div className="flex items-center gap-3">
        <div className="relative size-[34px] shrink-0 rounded-full">
          <img className="size-[34px] rounded-full object-cover" src={avatar} alt={name} width={34} height={34} />
          <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]" />
        </div>
        <div className="flex flex-col gap-0.5 whitespace-nowrap tracking-[-0.02em]">
          <p className="text-sm font-semibold leading-5 text-neutral-800">{name}</p>
          <p className="text-xs font-medium leading-4 text-neutral-500">
            {role} at {company}
          </p>
        </div>
      </div>
    </div>
  );
}
