import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { ctaContent, type CtaContent } from "@/content/landing/cta";

const NOTCH_PATH = "M50 45C57.3095 56.6952 71.2084 63.9997 85 64V0H0C13.7915 0 26.6905 7.30481 34 19L50 45Z";

/** Dark closing CTA with a notched top edge, conic glow, and trial checks. */
export function CtaDark({ content = ctaContent }: { content?: CtaContent }) {
  return (
    <div className="relative bg-neutral-900 px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30 mix-blend-overlay">
        <div className="absolute -inset-[40px] bg-[conic-gradient(from_-81deg,#3A8BFD_-72deg,#14B8A6_33deg,#F00_70deg,#EAB308_136deg,#5CFF80_214deg,#00FFF9_259deg,#3A8BFD_288deg,#14B8A6_393deg)] blur-[30px]" />
      </div>
      <div className="max-w-grid-width relative mx-auto">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 border-x border-white/5 [mask-image:linear-gradient(black,transparent)]" />
          <div className="absolute inset-y-0 left-1/2 w-[1200px] -translate-x-1/2">
            <GridPattern
              cellSize={60}
              className="text-white/15 [mask-composite:intersect] [mask-image:linear-gradient(black,transparent),radial-gradient(black,transparent)]"
            />
          </div>
        </div>
        <div className="relative top-0 z-0 mx-auto mt-0 flex h-16 max-w-[min(700px,calc(100vw-2rem))] -translate-y-px items-start justify-center text-white">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 85 64" className="h-full w-auto shrink-0 translate-x-px translate-y-px overflow-visible">
            <rect x="0" y="0" width="85" height="1" fill="currentColor" transform="translate(0, -1)" />
            <path d={NOTCH_PATH} fill="currentColor" />
          </svg>
          <div className="border-t-1 relative z-10 h-[calc(100%+1px)] min-w-0 grow border-current bg-current" />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 85 64"
            className="h-full w-auto shrink-0 -translate-x-px translate-y-px -scale-x-100 overflow-visible"
          >
            <rect x="0" y="0" width="85" height="1" fill="currentColor" transform="translate(0, -1)" />
            <path d={NOTCH_PATH} fill="currentColor" />
          </svg>
        </div>
        <div className="relative flex flex-col items-center px-4 pb-32 pt-24 text-center">
          <h2 className="font-display max-w-lg text-balance text-4xl font-medium text-neutral-50 sm:text-5xl">{content.title}</h2>
          <p className="mt-6 max-w-[560px] text-pretty text-lg font-medium text-neutral-400 sm:text-xl">{content.description}</p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <a
              href={content.primaryCta.href}
              className="flex h-10 items-center justify-center rounded-lg border border-neutral-200 bg-white px-5 text-center text-sm font-medium text-neutral-900 ring-white/20 transition-all hover:ring"
            >
              {content.primaryCta.label}
            </a>
            <a
              href={content.secondaryCta.href}
              className="flex h-10 items-center justify-center rounded-lg border border-transparent bg-white/20 px-5 text-center text-sm font-medium text-white ring-white/10 backdrop-blur-sm transition-all hover:ring"
            >
              {content.secondaryCta.label}
            </a>
          </div>
          {content.checks && (
          <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {content.checks.map((check) => (
              <li key={check} className="flex items-center gap-2 text-sm font-medium text-white/85">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <svg className="size-3" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                {check}
              </li>
            ))}
          </ul>
          )}
          {content.price && (
            <p className="mt-8 text-sm text-neutral-400">
              {content.price.label}{" "}
              <a href={content.price.href} className="ml-1 font-medium text-white underline-offset-4 hover:underline">
                {content.price.cta}
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
