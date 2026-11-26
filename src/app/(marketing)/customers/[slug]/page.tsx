import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { CustomerStoryBody } from "@/components/marketing/organisms/customer-story-body";
import { CustomerStoryHero } from "@/components/marketing/organisms/customer-story-hero";
import { CustomersPageCta } from "@/components/marketing/organisms/customers-page-cta";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { customerStories, getCustomerStory } from "@/content/pages/customer-stories";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return customerStories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = getCustomerStory((await params).slug);
  return story ? { title: `${story.title} | Komputy`, description: story.description } : {};
}

export default async function CustomerStoryPage({ params }: Props) {
  const story = getCustomerStory((await params).slug);
  if (!story) notFound();
  return (
    <MarketingLayout activePath="/customers">
      <CustomerStoryHero story={story} />
      <CustomerStoryBody story={story} />
      <GridSection className="border-y border-b-0">
        <GridColumn className="h-12 border-x sm:h-20" />
      </GridSection>
      <CustomersPageCta />
    </MarketingLayout>
  );
}
