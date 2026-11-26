import { EnterpriseFeatureGraphic } from "@/components/marketing/molecules/enterprise-feature-graphic";
import { enterpriseTeam, type EnterpriseFeature, type EnterpriseFeatureSection } from "@/content/pages/enterprise";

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

export function EnterpriseTeam({ content = enterpriseTeam }: { content?: EnterpriseFeatureSection }) {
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
<div className="divide-grid-border border-grid-border grid grid-cols-1 border-t md:grid-cols-2 md:divide-x">
{content.features.slice(3).map((f) => <Cell key={f.title} f={f} aspect="aspect-[3/2]" />)}
</div>
</div>
</div>
  );
}
