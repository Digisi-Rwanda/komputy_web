import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { EnterpriseFeatureGraphic } from "@/components/marketing/molecules/enterprise-feature-graphic";
import { enterpriseScale, type EnterpriseFeature, type EnterpriseFeatureSection } from "@/content/pages/enterprise";

function Cell({ f, aspect }: { f: EnterpriseFeature; aspect?: string }) {
  return (
    <div className="flex flex-col px-6 py-8 md:px-8">
      <EnterpriseFeatureGraphic rows={f.rows ?? []} aspect={aspect} />
      <h3 className="mt-6 text-base font-medium text-neutral-800">{f.title}</h3>
      <p className="mt-2 text-pretty text-sm text-neutral-500">{f.description}</p>
      <a className="max-w-fit whitespace-nowrap border px-5 py-2 font-medium shadow-sm transition-all hover:ring-4 hover:ring-neutral-200 border-neutral-200 bg-white hover:border-neutral-400 text-neutral-800 mx-[unset] mt-6 w-fit rounded-lg text-sm" href={f.cta.href}>
        {f.cta.label}
      </a>
    </div>
  );
}

export function EnterpriseScale({ content = enterpriseScale }: { content?: EnterpriseFeatureSection }) {
  const band = content.features[3];
  return (
<div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-y">
<div className="max-w-grid-width border-grid-border relative z-0 mx-auto border-x">
<div className="mx-auto flex w-full max-w-[632px] flex-col items-center px-4 pb-16 pt-24 text-center">
<h2 className="font-display max-w-[500px] text-balance text-3xl font-medium text-neutral-900 sm:text-4xl md:text-5xl">
{content.title}
</h2>
<p className="mt-4 text-pretty text-base text-neutral-500 sm:text-lg">
{content.description}
</p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 [&>*]:border-grid-border md:[&>*:not(:nth-child(3n))]:border-r md:[&>*:nth-child(n+4)]:border-t max-md:[&>*]:border-t border-grid-border border-t max-md:border-t-0">
{content.features.slice(0, 3).map((f) => <Cell key={f.title} f={f} />)}
</div>
{band && (
<div className="border-grid-border flex flex-col gap-6 border-t bg-neutral-100 px-6 py-6 md:flex-row md:items-center md:gap-12 md:px-10">
<div aria-hidden="true" className="relative flex h-[144px] w-[181px] shrink-0 items-center justify-center">
<KomputyLogo showWordmark={false} className="[filter:drop-shadow(0_2px_3px_rgba(0,0,0,0.25))_drop-shadow(0_10px_16px_rgba(0,0,0,0.18))] [&_svg]:size-[72px]" />
</div>
<div className="flex flex-col items-start">
<h3 className="text-base font-medium text-neutral-800">{band.title}</h3>
<p className="mt-1 text-sm text-neutral-500">{band.description}</p>
<a className="max-w-fit whitespace-nowrap border px-5 py-2 text-sm font-medium shadow-sm transition-all hover:ring-4 hover:ring-neutral-200 border-neutral-200 bg-white hover:border-neutral-400 text-neutral-800 mx-[unset] mt-4 rounded-lg" href={band.cta.href}>
{band.cta.label}
</a>
</div>
</div>
)}
</div>
</div>
  );
}
