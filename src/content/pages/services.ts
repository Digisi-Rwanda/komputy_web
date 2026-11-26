import { SERVICE_PAGES, type LiveServicePage, type SoonServicePage } from "@/data/services";
import { SERVICES, service } from "@/lib/services";
import type { ServiceId } from "@/types/domain";

export { SERVICE_PAGES, SERVICES, service, type LiveServicePage, type SoonServicePage, type ServiceId };

export const serviceSlugs = SERVICES.map((s) => s.id);
export const servicePage = (slug: string) => SERVICE_PAGES[slug as ServiceId] as LiveServicePage | SoonServicePage | undefined;

export const serviceCopy = {
  liveBadge: "Live",
  soonBadge: "Coming soon",
  audiencesTitle: "Built for the teams that sign the numbers.",
  slidesTitle: "Controls your auditors will ask about.",
  slidesDescription: "Every run is reviewed, reproducible and logged.",
  workflowTitle: "Six steps, from setup to report.",
  outputsTitle: "Everything you need to file and defend.",
  templatesTitle: "Know exactly what to upload.",
  templatesDescription: "Download the templates, no sign up needed.",
  templateDownload: "Download template",
  faqTitle: "Frequently asked questions",
  willDoTitle: "What it will do",
  interestTitle: "Register your interest",
  interestDescription: "We'll email you once, when it's ready to try.",
  interestSuccess: "You're on the list.",
  soonCta: { title: "Start with what's live today.", description: "Expected Credit Loss and Lease Accounting are ready now. Free for 14 days." },
};
