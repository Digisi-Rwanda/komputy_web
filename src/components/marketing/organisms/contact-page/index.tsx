import { contactCopy as c, type ContactTopic } from "@/content/pages/contact";
import { Mail, MapPin } from "lucide-react";
import { PageHero, PageSection } from "../service-page/shared";
import { ContactForm } from "./contact-form";

export function ContactPage({ topic }: { topic: ContactTopic }) {
  return (
    <>
      <PageHero badge={c.badge} title={c.title} description={c.description} />
      <PageSection className="max-w-screen-md mx-auto">
        <ContactForm defaultTopic={topic} />
      </PageSection>
      <PageSection title="Other ways to reach us">
        <ul className="grid grid-cols-1 overflow-hidden rounded-xl border border-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
          {c.cards.map((card) => {
            const Icon = card.title === "Office" ? MapPin : Mail;
            return (
              <li key={card.title} className="-mb-px -mr-px border-b border-r border-neutral-200 bg-white p-6">
                <Icon aria-hidden className="size-4 text-neutral-700" />
                <h3 className="mt-3 text-sm font-medium text-neutral-900">{card.title}</h3>
                <p className="mt-2 text-sm text-neutral-500">{card.body}</p>
                <a href={`mailto:${card.email}`} className="mt-3 block select-all font-mono text-xs text-neutral-700 hover:text-neutral-900">{card.email}</a>
              </li>
            );
          })}
        </ul>
      </PageSection>
    </>
  );
}
