import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowUpRight, Clock, Mail, MapPin } from "lucide-react";
import { PageIntro } from "@/components/organisms/PageIntro";
import { Section } from "@/components/atoms/Section";
import { IconBox } from "@/components/atoms/IconBox";
import { ArrowLink } from "@/components/atoms/Button";
import { Hl } from "@/components/atoms/Hl";
import { Reveal } from "@/components/motion/Reveal";
import { ContactForm, ContactFormFromQuery } from "@/components/contact/ContactForm";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { KigaliMap } from "@/components/contact/KigaliMap";
import { contactInfo } from "@/lib/content/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a demo, ask about pricing or get help with your data. We reply within one business day.",
};

const cell = "flex gap-5 border-line p-6 lg:p-8";
const label = "font-mono text-tag uppercase";

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title={<>Talk to <Hl>us.</Hl></>} intro="A demo, pricing or help with your data. We reply within one business day." />

      <Section label="How to reach us" inner="p-0!">
        <Reveal stagger={0.08} className="grid md:grid-cols-3">
          <div className={`${cell} border-b md:border-r md:border-b-0`}>
            <IconBox icon={Mail} />
            <div className="min-w-0 flex-1">
              <p className={label}>Email</p>
              <ul className="mt-3 space-y-2">
                {contactInfo.emails.map((e) => (
                  <li key={e} className="flex items-center justify-between gap-3">
                    <a href={`mailto:${e}`} className="truncate hover:text-blue">{e}</a>
                    <CopyEmail email={e} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={`${cell} border-b md:border-r md:border-b-0`}>
            <IconBox icon={Clock} tone="coral" />
            <div>
              <p className={label}>Hours</p>
              <p className="mt-3 text-ink-2">{contactInfo.hours[0]}<br />{contactInfo.hours[1]}</p>
            </div>
          </div>
          <div className={cell}>
            <IconBox icon={MapPin} tone="ochre" />
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className={label}>Office</p>
                <a href={contactInfo.maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-[0.7rem] uppercase text-blue hover:underline">
                  Open in maps <ArrowUpRight className="size-3.5" aria-hidden />
                </a>
              </div>
              <address className="mt-3 text-ink-2 not-italic">{contactInfo.office[0]}<br />{contactInfo.office[1]}</address>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section label="Send us a message" inner="p-0!">
        <div className="grid lg:grid-cols-12">
          <div className="border-b border-line bg-wash/60 px-5 py-12 sm:px-10 lg:col-span-7 lg:border-r lg:border-b-0 lg:px-14 lg:py-16">
            <Suspense fallback={<ContactForm />}>
              <ContactFormFromQuery />
            </Suspense>
          </div>
          <div className="lg:col-span-5">
            <KigaliMap />
          </div>
        </div>
      </Section>

      <Section label="Other links" inner="p-0!">
        <div className="grid md:grid-cols-3">
          {[
            ["Looking for pricing?", "See plans", "/pricing"],
            ["Security questionnaire?", "Security page", "/security"],
            ["Already a customer?", "Log in", "/sign-in"],
          ].map(([q, a, href], i) => (
            <div key={href} className={`flex flex-wrap items-center justify-between gap-3 border-line px-6 py-7 lg:px-8 ${i < 2 ? "border-b md:border-r md:border-b-0" : ""}`}>
              <span className="text-lead">{q}</span>
              <ArrowLink href={href}>{a}</ArrowLink>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
