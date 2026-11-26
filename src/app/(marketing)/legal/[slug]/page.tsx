import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { LegalPage } from "@/components/marketing/organisms/legal-page";
import { LEGAL, legalDoc } from "@/content/pages/legal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamicParams = false;
export const generateStaticParams = () => LEGAL.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const d = legalDoc((await params).slug);
  return d ? { title: `${d.title}`, description: d.intro, alternates: { canonical: `/legal/${d.slug}` } } : {};
}

export default async function Page({ params }: PageProps<"/legal/[slug]">) {
  const d = legalDoc((await params).slug);
  if (!d) notFound();
  return <MarketingLayout activePath={`/legal/${d.slug}`}><LegalPage doc={d} /></MarketingLayout>;
}
