import { Chip } from "@/components/atoms/Badge";
import { trust } from "@/lib/content";

function Items() {
  return (
    <>
      {trust.map((t) => (
        <li key={t.chip} className="flex shrink-0 items-center gap-3 px-8 font-mono text-[0.78rem] text-ink-2 lg:border-l lg:border-line">
          <Chip>{t.chip}</Chip>
          {t.text}
        </li>
      ))}
    </>
  );
}

export function TrustStrip() {
  return (
    <section aria-label="Built for regulated finance teams" className="relative border-b border-line bg-wash/60">
      <div className="flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:gap-0 lg:px-sheet lg:py-10">
        <p className="flex items-start gap-3 px-5 font-mono text-[0.9rem] leading-snug uppercase sm:px-10 lg:shrink-0 lg:px-0 lg:pr-10">
          <span aria-hidden className="mt-1 size-2.5 shrink-0 bg-blue" />
          Built for regulated
          <br className="hidden lg:block" /> finance teams
        </p>
        {/* desktop: static row; mobile: marquee (pure Tailwind animation) */}
        <ul className="hidden flex-1 justify-between lg:flex">
          <Items />
        </ul>
        <div className="overflow-hidden mask-x-from-85% lg:hidden">
          <ul className="flex w-max animate-marquee motion-reduce:animate-none">
            <Items />
            <Items />
          </ul>
        </div>
      </div>
    </section>
  );
}
