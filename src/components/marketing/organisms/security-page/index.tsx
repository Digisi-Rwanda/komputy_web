import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { COMPLIANCE, DATA, PRINCIPLES, SECURITY_EMAIL, SUBPROCESSORS, SUPPORT_FLOW, securityCopy as c } from "@/content/pages/security";
import { cn } from "@/lib/utils";
import { DataTable, IconGrid, PageCta, PageHero, PageSection, Steps } from "../service-page/shared";

const TONE = { positive: "bg-green-100 text-green-800", warning: "bg-amber-100 text-amber-800", info: "bg-blue-100 text-blue-800" };

export function SecurityPage() {
  return (
    <>
      <PageHero badge={c.badge} title={c.title} description={c.description}>
        <MarketingButton href={`mailto:${SECURITY_EMAIL}`} className="mx-0">Contact security</MarketingButton>
        <MarketingButton href="/legal/dpa" variant="secondary" className="mx-0">Read the DPA</MarketingButton>
      </PageHero>
      <PageSection title={c.principlesTitle}><IconGrid items={PRINCIPLES} /></PageSection>
      <PageSection title={c.supportTitle} description={c.supportDescription}><Steps steps={SUPPORT_FLOW} /></PageSection>
      <PageSection title={c.complianceTitle}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {COMPLIANCE.map((x) => (
            <div key={x.item} className="rounded-xl border border-neutral-200 bg-white p-6">
              <p className="text-sm font-medium text-neutral-900">{x.item}</p>
              <span className={cn("mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium", TONE[x.tone])}>{x.status}</span>
            </div>
          ))}
        </div>
      </PageSection>
      <PageSection title={c.dataTitle}>
        <DataTable caption={c.dataTitle} head={["Topic", "Detail"]} rows={DATA.map(([k, v]) => [k, v])} />
      </PageSection>
      <PageSection title={c.subprocessorsTitle}>
        <DataTable caption={c.subprocessorsTitle} head={["Provider", "Purpose", "Region"]} rows={SUBPROCESSORS.map((s) => [s.provider, s.purpose, s.region])} />
      </PageSection>
      <PageSection title={c.contactTitle} description={c.contactDescription}>
        <a href={`mailto:${SECURITY_EMAIL}`} className="font-mono text-lg text-neutral-900 underline underline-offset-4 hover:text-neutral-600">{SECURITY_EMAIL}</a>
      </PageSection>
      <PageCta title={c.cta.title} description={c.cta.description} />
    </>
  );
}
