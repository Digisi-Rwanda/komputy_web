import { HeroRibbons } from "@/components/marketing/atoms/hero-ribbons";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { contactCopy as c, type ContactTopic } from "@/content/pages/contact";
import { Clock, Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { ContactForm } from "./contact-form";

const icons = { mail: Mail, clock: Clock, pin: MapPin };

/**
 * Contact: one mint band under the floating nav. Big title with the promise on the right, the form card next to a
 * tall photo, then three ways to reach us; the footer sheet follows (no CTA, the form is the call to action).
 */
export function ContactPage({ topic }: { topic: ContactTopic }) {
  return (
    <section className="relative isolate overflow-hidden bg-mint-400 pb-[clamp(5rem,9vw,8rem)] pt-28 sm:pt-32 lg:pt-36">
      <HeroRibbons className="absolute right-0 top-0 -z-10 h-[620px] w-full opacity-50 [mask-image:linear-gradient(to_bottom,black_30%,transparent)] lg:w-[65%]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[45%] -z-10 bg-gradient-to-b from-mint-250/0 to-mint-250"
      />

      <SiteContainer>
        <SlideUp className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <span className="inline-flex items-center rounded-full bg-pure-white/80 px-4 py-1.5 text-[13px] font-semibold text-navy-900 shadow-[0_6px_20px_-12px_rgba(11,45,77,0.4)] ring-1 ring-navy-900/5 backdrop-blur">
              {c.label}
            </span>
            <h1 className="font-display mt-6 text-[clamp(3rem,1.6rem+5vw,6.5rem)] font-medium leading-[0.98] tracking-[-0.035em] text-navy-900">
              {c.title}
            </h1>
          </div>
          <p className="max-w-[26rem] text-pretty text-[clamp(1.02rem,0.95rem+0.3vw,1.25rem)] leading-relaxed text-navy-700 lg:pb-2 lg:text-right">
            {c.description}
          </p>
        </SlideUp>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-4 lg:grid-cols-12">
          <SlideUp delay={120} className="lg:col-span-7 xl:col-span-8">
            <ContactForm defaultTopic={topic} />
          </SlideUp>
          <SlideUp
            delay={200}
            className="relative hidden min-h-[420px] overflow-hidden rounded-[28px] bg-mint-200 shadow-[0_24px_60px_-34px_rgba(11,45,77,0.4)] lg:col-span-5 lg:block xl:col-span-4"
          >
            <Image
              src={c.photo.src}
              alt={c.photo.alt}
              fill
              sizes="(min-width:1280px) 32vw, 40vw"
              className="object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-navy-950/40 via-transparent to-transparent"
            />
            <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-pure-white/85 px-3.5 py-1.5 text-[13px] font-semibold text-navy-900 ring-1 ring-pure-white/60 backdrop-blur-md">
              <MapPin className="size-3.5" />
              {c.chip}
            </span>
          </SlideUp>
        </div>

        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {c.channels.map((ch, i) => {
            const Icon = icons[ch.icon];
            return (
              <li key={ch.title} className="h-full">
                <SlideUp
                  delay={i * 80}
                  className="flex h-full flex-col items-center rounded-[28px] bg-pure-white px-6 py-9 text-center shadow-[0_24px_60px_-34px_rgba(11,45,77,0.4)] ring-1 ring-navy-900/5 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                  <span className="flex size-14 items-center justify-center rounded-full bg-mint-100 text-brand-800 ring-1 ring-brand-700/10">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h2 className="mt-5 text-[19px] font-semibold text-navy-900">
                    {ch.title}
                  </h2>
                  <div className="mt-2 flex flex-col gap-1 text-[15px] text-navy-600">
                    {ch.lines.map((l) =>
                      "href" in l ? (
                        <a
                          key={l.text}
                          href={l.href}
                          className="transition-colors hover:text-brand-700"
                        >
                          {l.text}
                        </a>
                      ) : (
                        <span key={l.text}>{l.text}</span>
                      ),
                    )}
                  </div>
                </SlideUp>
              </li>
            );
          })}
        </ul>
      </SiteContainer>
    </section>
  );
}
