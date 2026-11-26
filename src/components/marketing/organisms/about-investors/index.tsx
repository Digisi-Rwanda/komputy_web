import { GridSection } from "@/components/marketing/atoms/grid-section";
import { aboutInvestorsContent } from "@/content/pages/about";

export function AboutInvestors({
  content = aboutInvestorsContent,
}: {
  content?: typeof aboutInvestorsContent;
}) {
  return (
    <GridSection
      className="scroll-mt-16 border-y !border-t border-neutral-150"
      id="investors"
    >
      <div className="relative z-0 mx-auto max-w-grid-width border-x border-neutral-150 px-5 pb-8 pt-16">
        <h2 className="max-w-[472px] text-pretty text-3xl font-medium tracking-[-0.02em] text-neutral-900">
          {content.title}
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-8 xs:grid-cols-2 md:grid-cols-2 md:gap-y-12">
          {content.investors.map((inv) => (
            <a
              key={inv.href}
              href={inv.href}
              className="group flex items-center gap-3"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-black/5 bg-neutral-100 text-[11px] font-semibold text-neutral-700"
              >
                {inv.initials}
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium tracking-[-0.02em] text-neutral-800 transition-colors group-hover:text-neutral-900">
                  {inv.name}
                </span>
                <span className="truncate text-xs tracking-[-0.02em] text-neutral-500">
                  {inv.company}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </GridSection>
  );
}
