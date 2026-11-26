import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { PricingFaq } from "@/components/marketing/organisms/pricing-faq";
import { serviceCopy as c, service, type LiveServicePage, type SoonServicePage } from "@/content/pages/services";
import { Download } from "lucide-react";
import { DataTable, IconGrid, PageCta, PageHero, PageSection, Steps } from "./shared";
import { ServiceSlides } from "./slides";
import { InterestForm } from "./interest-form";

export function ServiceLive({ page }: { page: LiveServicePage }) {
  const s = service(page.id);
  return (
    <>
      <PageHero badge={`${s.standard} · ${c.liveBadge}`} title={page.title} description={page.sub}>
        <MarketingButton href={`/sign-up?service=${page.id}`} className="mx-0">Start {s.short} trial</MarketingButton>
        <MarketingButton href="/contact?topic=demo" variant="secondary" className="mx-0">Book a demo</MarketingButton>
      </PageHero>
      <PageSection title={c.audiencesTitle}><IconGrid items={page.audiences} /></PageSection>
      <PageSection title={c.slidesTitle} description={c.slidesDescription}>
        <ServiceSlides items={page.controls} />
      </PageSection>
      <PageSection id="workflow" title={c.workflowTitle}><Steps steps={page.workflow} /></PageSection>
      <PageSection title={c.outputsTitle}><IconGrid items={page.outputs} /></PageSection>
      <PageSection id="templates" title={c.templatesTitle} description={c.templatesDescription}>
        <div className="flex flex-col gap-10">
          {page.inputs.map((f) => (
            <div key={f.name}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-medium text-neutral-900">{f.name}</h3>
                <a href={f.template} download className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-900">
                  <Download aria-hidden className="size-4" />{c.templateDownload}
                </a>
              </div>
              <DataTable
                caption={f.name}
                head={["Column", "Required", "Notes"]}
                rows={f.columns.map((col) => [col.name, col.required ? "Yes" : "Optional", col.note ?? ""])}
              />
            </div>
          ))}
        </div>
      </PageSection>
      <PricingFaq content={{ title: c.faqTitle, items: page.faq.map((f) => ({ question: f.q, answer: [{ text: f.a }] })) }} />
      <PageCta title={page.cta.title} description={page.cta.sub} />
    </>
  );
}

export function ServiceSoon({ page }: { page: SoonServicePage }) {
  const s = service(page.id);
  return (
    <>
      <PageHero badge={`${s.standard} · ${c.soonBadge}`} title={page.title} description={page.sub} />
      <PageSection title={c.willDoTitle}><IconGrid items={page.willDo} /></PageSection>
      <PageSection id="interest" title={c.interestTitle} description={c.interestDescription} align="center">
        <InterestForm serviceId={page.id} serviceName={s.name} successText={c.interestSuccess} />
      </PageSection>
      <PageCta title={c.soonCta.title} description={c.soonCta.description} />
    </>
  );
}
