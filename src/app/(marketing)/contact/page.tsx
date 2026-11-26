import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { ContactPage } from "@/components/marketing/organisms/contact-page";
import { isContactTopic } from "@/content/pages/contact";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us what you need. We'll come back within one business day.",
  alternates: { canonical: "/contact" },
};

export default async function Page({ searchParams }: PageProps<"/contact">) {
  const t = (await searchParams).topic;
  const topic = Array.isArray(t) ? t[0] : t;
  return (
    <MarketingLayout activePath="/contact">
      <ContactPage key={topic} topic={isContactTopic(topic) ? topic : "demo"} />
    </MarketingLayout>
  );
}
