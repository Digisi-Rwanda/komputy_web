import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { contactCopy as c, type ContactTopic } from "@/content/pages/contact";
import { Mail, MapPin } from "lucide-react";
import { ContactForm } from "./contact-form";

/** One section: title and form on the left, ways to reach us on the right. */
export function ContactPage({ topic }: { topic: ContactTopic }) {
  return (
    <GridSection className="border-b">
      <GridColumn className="border-x">
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(black,transparent)]">
          <GridPattern cellSize={60} className="text-neutral-200" />
        </div>
        <div className="relative grid grid-cols-1 gap-12 px-4 pb-16 pt-20 sm:px-10 sm:pt-28 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <SlideUp>
            <h1 className="text-balance font-display text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15]">{c.title}</h1>
            <p className="mb-10 mt-4 text-pretty text-base text-neutral-500 sm:text-lg">{c.description}</p>
            <ContactForm defaultTopic={topic} />
          </SlideUp>
          <SlideUp delay={150}>
            <ul className="overflow-hidden rounded-xl border border-neutral-200 lg:mt-[7.5rem]">
              {c.cards.map((card) => {
                const Icon = card.title === "Office" ? MapPin : Mail;
                return (
                  <li key={card.title} className="border-b border-neutral-200 bg-white p-6 last:border-0">
                    <Icon aria-hidden className="size-4 text-neutral-700" />
                    <h2 className="mt-3 text-sm font-medium text-neutral-900">{card.title}</h2>
                    <p className="mt-2 text-sm text-neutral-500">{card.body}</p>
                    <a href={`mailto:${card.email}`} className="mt-3 block select-all font-mono text-xs text-neutral-700 hover:text-neutral-900">{card.email}</a>
                  </li>
                );
              })}
            </ul>
          </SlideUp>
        </div>
      </GridColumn>
    </GridSection>
  );
}
