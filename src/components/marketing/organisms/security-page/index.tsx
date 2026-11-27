import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { COMPLIANCE, DATA, PRINCIPLES, SECURITY_EMAIL, SUBPROCESSORS, SUPPORT_FLOW, securityCopy as c } from "@/content/pages/security";
import { cn } from "@/lib/utils";
import { DataTable, IconGrid, PageSection, Steps } from "../service-page/shared";

const TONE = { positive: "bg-green-100 text-green-800", warning: "bg-amber-100 text-amber-800", info: "bg-blue-100 text-blue-800" };

export function SecurityPage() {
  return (
    <>
      <GridSection className="border-b">
        <GridColumn className="border-x">
          <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(black,transparent)]">
            <GridPattern cellSize={60} className="text-neutral-200" />
          </div>
          <div className="relative px-4 pb-16 pt-20 sm:px-10 sm:pt-28">
            <SlideUp className="max-w-2xl">
              <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700">{c.badge}</span>
              <h1 className="mt-5 text-balance font-display text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15]">{c.title}</h1>
              <p className="mt-5 text-pretty text-base text-neutral-500 sm:text-xl">{c.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <MarketingButton href={`mailto:${SECURITY_EMAIL}`} className="mx-0">Contact security</MarketingButton>
                <MarketingButton href="/legal/dpa" variant="secondary" className="mx-0">Read the DPA</MarketingButton>
              </div>
            </SlideUp>
            <SlideUp delay={150} className="mt-14"><IconGrid items={PRINCIPLES} /></SlideUp>
          </div>
        </GridColumn>
      </GridSection>
      <PageSection title={c.supportTitle} description={c.supportDescription}>
        <Steps steps={SUPPORT_FLOW} />
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm font-medium text-neutral-900">{c.complianceTitle}</span>
          {COMPLIANCE.map((x) => (
            <span key={x.item} className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1 pl-3 pr-1 text-xs text-neutral-800">
              {x.item}
              <span className={cn("rounded-full px-2 py-0.5 font-medium", TONE[x.tone])}>{x.status}</span>
            </span>
          ))}
        </div>
      </PageSection>
      <PageSection>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-lg font-medium text-neutral-900">{c.dataTitle}</h2>
            <DataTable caption={c.dataTitle} head={["Topic", "Detail"]} rows={DATA.map(([k, v]) => [k, v])} />
          </div>
          <div>
            <h2 className="mb-4 text-lg font-medium text-neutral-900">{c.subprocessorsTitle}</h2>
            <DataTable caption={c.subprocessorsTitle} head={["Provider", "Purpose", "Region"]} rows={SUBPROCESSORS.map((s) => [s.provider, s.purpose, s.region])} />
          </div>
        </div>
        <p className="mt-10 text-sm text-neutral-500">
          {c.contact}{" "}
          <a href={`mailto:${SECURITY_EMAIL}`} className="font-mono text-neutral-900 underline underline-offset-4 hover:text-neutral-600">{SECURITY_EMAIL}</a>
        </p>
      </PageSection>
    </>
  );
}
