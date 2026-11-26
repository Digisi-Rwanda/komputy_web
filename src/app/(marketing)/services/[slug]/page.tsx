import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { ServiceLive, ServiceSoon } from "@/components/marketing/organisms/service-page";
import { service, servicePage, serviceSlugs } from "@/content/pages/services";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamicParams = false;
export const generateStaticParams = () => serviceSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const page = servicePage((await params).slug);
  if (!page) return {};
  const name = service(page.id).name;
  return { title: `${name}`, description: page.sub, alternates: { canonical: `/services/${page.id}` } };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const page = servicePage((await params).slug);
  if (!page) notFound();
  return (
    <MarketingLayout activePath={`/services/${page.id}`}>
      {page.kind === "live" ? <ServiceLive page={page} /> : <ServiceSoon page={page} />}
    </MarketingLayout>
  );
}
