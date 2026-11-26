import { EnterpriseContactForm } from "@/components/marketing/molecules/enterprise-contact-form";
import { enterpriseCta, type EnterpriseCtaContent } from "@/content/pages/enterprise";

export function EnterpriseCta({ content = enterpriseCta }: { content?: EnterpriseCtaContent }) {
  return (
<>
<div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-t">
<div className="max-w-grid-width border-grid-border relative z-0 mx-auto h-12">
<div className="border-grid-border pointer-events-none absolute inset-0 border-x [mask-image:linear-gradient(black,transparent)]">
</div>
</div>
</div>
<div className="relative bg-neutral-900 px-4">
<div className="max-w-grid-width relative mx-auto">
<div className="pointer-events-none absolute inset-0 overflow-hidden">
<div className="absolute inset-0 border-x border-white/5 [mask-image:linear-gradient(black,transparent)]">
</div>
<div className="absolute inset-y-0 left-1/2 w-[1200px] -translate-x-1/2">
<svg className="pointer-events-none absolute inset-0 text-white/15 [mask-composite:intersect] [mask-image:linear-gradient(black,transparent),radial-gradient(black,transparent)]" width="100%" height="100%">
<defs>
<pattern id="enterprise-cta-grid" x="-1" y="-1" width="60" height="60" patternUnits="userSpaceOnUse">
<path d="M 60 0 L 0 0 0 60" fill="transparent" stroke="currentColor" strokeWidth="1" />
</pattern>
</defs>
<rect fill="url(#enterprise-cta-grid)" width="100%" height="100%" />
</svg>
</div>
</div>
<div className="relative top-0 z-0 mx-auto mt-0 flex h-16 max-w-[min(700px,calc(100vw-2rem))] -translate-y-px items-start justify-center text-white">
<svg viewBox="0 0 85 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-auto shrink-0 translate-x-px translate-y-px overflow-visible">
<rect x="0" y="0" width="85" height="1" fill="currentColor" transform="translate(0, -1)" />
<path d="M50 45C57.3095 56.6952 71.2084 63.9997 85 64V0H0C13.7915 0 26.6905 7.30481 34 19L50 45Z" fill="currentColor" />
</svg>
<div className="border-t-1 relative z-10 h-[calc(100%+1px)] min-w-0 grow border-current bg-current">
</div>
<svg viewBox="0 0 85 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-auto shrink-0 -translate-x-px translate-y-px -scale-x-100 overflow-visible">
<rect x="0" y="0" width="85" height="1" fill="currentColor" transform="translate(0, -1)" />
<path d="M50 45C57.3095 56.6952 71.2084 63.9997 85 64V0H0C13.7915 0 26.6905 7.30481 34 19L50 45Z" fill="currentColor" />
</svg>
</div>

<div id="contact" className="flex scroll-mt-24 flex-col items-center px-4 pb-32 pt-24">
  <div className="flex w-full max-w-2xl flex-col px-6">
    <h2 className="font-display text-balance text-4xl font-medium text-neutral-50">{content.title}</h2>
    <p className="mt-2 max-w-[430px] text-pretty text-lg font-medium text-neutral-400">{content.description}</p>
  </div>
  <div className="relative mt-14 w-full max-w-2xl rounded-xl bg-gradient-to-b from-[#2D2D2D] via-transparent to-transparent p-px">
    <div className="rounded-[11px] bg-gradient-to-b from-[#0B2D4D] to-transparent sm:p-4">
      <div className="relative">
        <EnterpriseContactForm content={content.form} />
      </div>
    </div>
  </div>
</div>
</div>
</div>
</>
  );
}
