import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { integrationsContent } from "@/content/landing/integrations";
import { cn } from "@/lib/utils";
import { useId } from "react";

/** Generic glyphs only: tool names render as text, never as brand logos. */
function TileIcon({ kind }: { kind: "sheet" | "erp" | "api" }) {
  return (
    <svg className="size-5 text-neutral-500" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      {kind === "sheet" && <path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16" />}
      {kind === "erp" && <path d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />}
      {kind === "api" && <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />}
    </svg>
  );
}

const tile = "absolute rounded-lg bg-gradient-to-b from-neutral-100 to-white transition-[transform,box-shadow] duration-150 ease-out";

export function Integrations({ content = integrationsContent }: { content?: typeof integrationsContent }) {
  const gridId = `grid-${useId()}`;
  return (
    <GridSection className="border-y bg-neutral-50">
      <GridColumn className="border-x md:h-[440px]">
        <div className="absolute inset-0 max-md:overflow-clip">
          <div className="absolute left-[-590px] h-[360px] w-[1600px] max-md:bottom-0 max-md:[mask-image:linear-gradient(black_80%,transparent)] md:-left-px md:top-1/2 md:h-[480px] md:-translate-y-1/2">
            <svg className="pointer-events-none absolute inset-0 text-neutral-200 [mask-image:linear-gradient(transparent,black,transparent)] md:[mask-image:linear-gradient(90deg,transparent,black_70%,transparent)]" width="100%" height="100%">
              <defs>
                <pattern id={gridId} x={-1} y={-1} width={60} height={60} patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="transparent" stroke="currentColor" strokeWidth={2} />
                </pattern>
              </defs>
              <rect fill={`url(#${gridId})`} width="100%" height="100%" />
            </svg>
            <div className="absolute inset-0">
              {content.tiles.map(({ top, left, label, kind, soon }) => (
                <div
                  key={`${top}-${left}`}
                  className={cn(
                    tile,
                    label
                      ? "flex flex-col items-center justify-center gap-1 shadow-md hover:z-10 hover:-translate-y-0.5 hover:scale-[1.025] hover:shadow-xl"
                      : "opacity-30 shadow-[0_2px_6px_0_#0003_inset]",
                  )}
                  style={{ width: 61, height: 61, top, left }}
                >
                  {kind && <TileIcon kind={kind} />}
                  {label && <span className="max-w-full truncate px-1 text-[9px] font-semibold leading-none text-neutral-700">{label}</span>}
                  {soon && (
                    <span className="absolute -right-2 -top-2 rounded-full bg-neutral-900 px-1.5 py-0.5 text-[8px] font-semibold uppercase leading-none text-white">Soon</span>
                  )}
                  <div className="absolute inset-0 rounded-[inherit] border border-black/20 [mask-image:linear-gradient(#000a,black)]" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="pointer-events-none relative px-4 pb-8 pt-14 md:px-10 md:py-28">
          <h2 className="font-display max-w-sm text-pretty text-3xl font-medium text-neutral-900 sm:text-4xl md:text-[2.5rem]">{content.title}</h2>
          <p className="mt-3 max-w-sm text-pretty text-base text-neutral-500 sm:text-lg">{content.description}</p>
          <div className="mt-8">
            <a
              href={content.cta.href}
              className="pointer-events-auto mx-auto max-w-fit whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 shadow-sm transition-all hover:border-neutral-400 hover:ring-4 hover:ring-neutral-200"
            >
              {content.cta.text}
            </a>
          </div>
        </div>
        <div className="relative h-[360px] md:hidden" />
      </GridColumn>
    </GridSection>
  );
}
