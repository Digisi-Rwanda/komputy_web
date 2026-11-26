import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { enterpriseHero, type EnterpriseHeroContent } from "@/content/pages/enterprise";

export function EnterpriseHero({ content = enterpriseHero }: { content?: EnterpriseHeroContent }) {
  const { badge, title, description, primaryCta, secondaryCta, panel } = content;
  return (
    <div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-b">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto text-center pt-16">
        <div className="border-grid-border pointer-events-none absolute inset-0 border-x [mask-image:linear-gradient(transparent,black_50%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden">
          <div className="absolute -left-1/4 top-0 h-full w-[150%] opacity-15">
            <div className="size-full bg-[linear-gradient(90deg,#7B57BE,#EAD537)] [mask-image:linear-gradient(transparent_15%,black_60%,transparent)]" />
          </div>
        </div>
        <div className="mx-auto max-w-xl px-4">
          <div className="relative mx-auto flex w-fit items-center gap-2 overflow-hidden rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium leading-tight text-neutral-600 animate-slide-up-fade motion-reduce:animate-fade-in [--offset:10px] [animation-duration:1s] [animation-fill-mode:both]">
            <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" className="size-4 text-neutral-800">
              <g fill="currentColor">
                <ellipse cx="9" cy="9" fill="none" rx="7.25" ry="3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                <ellipse cx="9" cy="9" fill="none" rx="3" ry="7.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                <circle cx="9" cy="9" fill="none" r="7.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </g>
            </svg>
            {badge}
          </div>
          <h1 className="font-display text-center text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15] animate-slide-up-fade motion-reduce:animate-fade-in [--offset:20px] [animation-duration:1s] [animation-fill-mode:both] mt-6">
            {title}
          </h1>
          <p className="mt-6 text-center text-lg text-neutral-600 sm:text-xl animate-slide-up-fade [--offset:10px] [animation-delay:150ms] [animation-duration:1s] [animation-fill-mode:both]">
            {description}
          </p>
          <div className="mx-auto mt-10 flex max-w-fit justify-center space-x-4 animate-fade-in [animation-delay:300ms] [animation-duration:500ms] [animation-fill-mode:both]">
            <a
              target={primaryCta.target}
              className="mx-auto max-w-fit whitespace-nowrap border px-5 py-2 text-sm font-medium shadow-sm transition-all hover:ring-4 hover:ring-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-500 disabled:cursor-not-allowed disabled:hover:ring-0 disabled:border-neutral-200 border-black bg-black text-white hover:bg-neutral-800 rounded-lg"
              href={primaryCta.href}
            >
              {primaryCta.label}
            </a>
            <a
              target={secondaryCta.target}
              className="mx-auto max-w-fit whitespace-nowrap border px-5 py-2 text-sm font-medium shadow-sm transition-all hover:ring-4 hover:ring-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-500 disabled:cursor-not-allowed disabled:hover:ring-0 disabled:border-neutral-200 border-neutral-200 bg-white hover:border-neutral-400 text-neutral-800 rounded-lg"
              href={secondaryCta.href}
            >
              {secondaryCta.label}
            </a>
          </div>
        </div>
        <div className="relative mx-auto mt-16 w-full max-w-screen-md px-4">
          <div className="relative rounded-2xl [mask-image:linear-gradient(black_50%,transparent_98%)]">
            <div className="aspect-[2079/1080] overflow-hidden rounded-2xl border border-white bg-white/30 p-3">
              <div className="flex size-full flex-col rounded-lg border border-neutral-200 bg-white text-left shadow-sm">
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                  <KomputyLogo className="[&_svg]:size-6" />
                  <span className="text-xs font-medium text-neutral-500">
                    {panel.title} &middot; {panel.caption}
                  </span>
                </div>
                <ul className="flex flex-1 flex-col justify-center divide-y divide-neutral-100 px-4">
                  {panel.rows.map((r) => (
                    <li key={r.label} className="flex items-center gap-3 py-2 sm:py-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[11px] font-semibold text-neutral-700">{r.initials}</span>
                      <span className="min-w-0 truncate text-xs font-semibold text-neutral-800 sm:text-sm">{r.label}</span>
                      <span className="hidden min-w-0 truncate text-xs text-neutral-500 sm:block">{r.detail}</span>
                      <span className="ml-auto shrink-0 rounded-md bg-neutral-800 px-2.5 py-1 text-[11px] font-medium text-white">{r.badge}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl p-px [background:linear-gradient(to_bottom,#fff,transparent)] [mask-clip:content-box,border-box] [mask-composite:exclude] [mask-image:linear-gradient(#000_0_0),linear-gradient(#000_0_0)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
