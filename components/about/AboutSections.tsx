import Image from "next/image";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Hl } from "@/components/atoms/Hl";
import { ArrowLink } from "@/components/atoms/Button";
import { RiseLines } from "@/components/motion/RiseLines";
import { RiseOnView } from "@/components/motion/RiseOnView";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Reveal } from "@/components/motion/Reveal";
import { Counter } from "@/components/motion/Counter";
import { Timeline } from "./Timeline";
import { aboutStats, values, team, workingWith } from "@/lib/content/about";

export function AboutHero() {
  return (
    <section aria-label="About Komputy" className="relative border-b border-line">
      <div className="px-5 pt-12 pb-12 lg:pt-16 lg:pb-14 sm:px-10 lg:px-sheet">
        <Eyebrow>About Komputy</Eyebrow>
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <RiseLines className="font-display text-intro lg:col-span-7">
            We build the tools we <Hl>wished we had</Hl> at quarter-end.
          </RiseLines>
          <Reveal delay={0.6} className="max-w-[44ch] text-lead text-ink-2 lg:col-span-5 lg:pt-3">
            We are IFRS and risk practitioners from Kigali. For years we built provision models and lease schedules in spreadsheets for banks across East Africa. Komputy is what we built so no one has to do that again.
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Story() {
  return (
    <Section label="Our mission and story">
      {/* mission + numbers, folded in from their own section */}
      <Eyebrow>Our mission</Eyebrow>
      <RiseOnView className="mt-6 max-w-[26ch] font-display text-h2">
        Every finance team in Africa should close with numbers they <Hl>can defend,</Hl> without a spreadsheet holding the quarter together.
      </RiseOnView>
      <Reveal stagger={0.12} className="mt-20 grid border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        {aboutStats.map((s, i) => (
          <div key={s.title} className="border-line py-8 not-last:border-b sm:px-8 sm:nth-[odd]:pl-0 sm:nth-[-n+2]:border-b lg:border-r lg:not-last:border-b-0 lg:nth-[-n+2]:border-b-0 lg:first:pl-0 lg:last:border-r-0">
            <p className={`font-display text-[clamp(3.2rem,5.5vw,4.8rem)] leading-none tracking-[-0.05em] ${["text-blue", "text-navy", "text-coral", "text-blue"][i % 4]}`}>
              {s.plain ? s.value : <Counter value={s.value} suffix={s.suffix} />}
            </p>
            <h3 className="mt-4 font-display text-h3">{s.title}</h3>
            <p className="mt-2 max-w-[26ch] font-mono text-[0.78rem] leading-relaxed text-ink-2">{s.text}</p>
          </div>
        ))}
      </Reveal>
      <SectionHead
        className="mt-24"
        title={
          <ScrubWords className="font-display text-h2">
            From spreadsheets <Hl>to software.</Hl>
          </ScrubWords>
        }
        intro="Five years of client work turned into one product."
      />
      <Timeline />
    </Section>
  );
}

export function Values() {
  return (
    <Section label="What we believe">
      <Eyebrow tone="coral">What we believe</Eyebrow>
      <RiseOnView className="mt-6 font-display text-h2">Four things we won&apos;t trade.</RiseOnView>
      <Reveal as="ol" stagger={0.1} className="mt-14 border-t border-line">
        {values.map((v, i) => (
          <li key={v.title} className={`grid gap-3 border-b border-line py-8 md:grid-cols-12 md:items-baseline md:gap-8 ${i === 0 ? "-mx-5 bg-coral-wash px-5 sm:-mx-6 sm:px-6" : ""}`}>
            <span className="font-display text-[2.4rem] leading-none tracking-[-0.04em] text-coral md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="font-display text-[1.5rem] tracking-[-0.04em] md:col-span-4">{v.title}</h3>
            <p className="max-w-[52ch] text-ink-2 md:col-span-7">{v.text}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}

export function Team() {
  return (
    <Section id="careers" label="Team and careers">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            The people <Hl>behind it.</Hl>
          </ScrubWords>
        }
        intro={
          <>
            A small team of accountants, risk modellers and engineers in Kigali.
            <ArrowLink href="mailto:careers@komputy.com" className="mt-4 flex">We hire practitioners · careers@komputy.com</ArrowLink>
          </>
        }
      />
      <Reveal className="relative mt-16 aspect-[4/3] overflow-hidden border border-line bg-paper sm:aspect-[21/8]">
        {/* shortcut: AI-generated placeholder cropped from the design; replace with a real team photo */}
        <Image src="/images/about/team-hero.webp" alt="Four members of the Komputy team discussing a model around laptops" fill sizes="(min-width:1280px) 1192px, 100vw" className="object-cover" />
      </Reveal>
      <Reveal stagger={0.1} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((p) => (
          <figure key={p.name} className="relative border border-line">
            <div className="relative aspect-[6/5] bg-wash">
              <Image src={p.photo} alt={`Portrait of ${p.name}`} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
              <div>
                <p className="font-display text-[1.1rem] tracking-[-0.03em]">{p.name}</p>
                <p className="mt-1 font-mono text-[0.68rem] uppercase text-ink-2">{p.role}</p>
              </div>
              <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn`} className="inline-flex size-11 items-center justify-center border border-ink font-mono text-[0.8rem] font-bold transition-colors hover:bg-ink hover:text-on-ink">
                in
              </a>
            </figcaption>
          </figure>
        ))}
      </Reveal>
      {/* Built by, folded in from its own section */}
      <Reveal className="mt-16 grid gap-10 border border-ochre/50 bg-ochre-wash p-8 lg:grid-cols-12 lg:p-10">
        <div className="lg:col-span-7">
          <Eyebrow tone="ochre">Built by FSC (Rwanda) Limited</Eyebrow>
          <p className="mt-5 max-w-[56ch] text-ink-2">
            Komputy is built by FSC (Rwanda) Limited, an IFRS and risk advisory practice. That practice still works with clients every quarter, so Komputy is tested on real portfolios and real audits by the people who used to do this work by hand.
          </p>
        </div>
        <div className="lg:col-span-5">
          <Eyebrow tone="ochre">Working with</Eyebrow>
          <ul className="mt-5 space-y-3">
            {workingWith.map((w) => (
              <li key={w} className="flex items-start gap-3">
                <span aria-hidden className="mt-2 size-2 shrink-0 bg-ochre" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
