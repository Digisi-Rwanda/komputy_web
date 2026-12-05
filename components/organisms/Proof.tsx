import Image from "next/image";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Hl } from "@/components/atoms/Hl";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { proofStats } from "@/lib/content";

export function Proof() {
  return (
    <Section id="proof" label="Proof">
      <Eyebrow>Proof</Eyebrow>
      <SectionHead
        className="mt-6"
        title={<h2 className="font-display text-h2">Built with the people <Hl>who audit</Hl> these numbers.</h2>}
        intro="Komputy was built in Kigali by practising IFRS specialists, and is tested every quarter against real portfolios and real audits."
      />
      <Reveal stagger={0.12} className="mt-16 grid border-y border-line md:grid-cols-3">
        {proofStats.map((s) => (
          <div key={s.title} className="border-b border-line px-0 py-8 last:border-b-0 md:border-r md:border-b-0 md:px-8 md:first:pl-0 md:last:border-r-0">
            <p className="font-display text-[clamp(3.2rem,5.5vw,4.8rem)] leading-none tracking-[-0.05em] text-blue">
              <Counter value={s.value} suffix={s.suffix} />
            </p>
            <h3 className="mt-4 font-display text-h3">{s.title}</h3>
            <p className="mt-2 max-w-[30ch] font-mono text-[0.78rem] leading-relaxed text-ink-2">{s.text}</p>
          </div>
        ))}
      </Reveal>
      <Reveal className="relative mt-14 aspect-[16/7] overflow-hidden border border-line">
        {/* shortcut: AI-generated placeholder photo from the design; replace with a real team photo */}
        <Image src="/images/proof/team.webp" alt="Two finance professionals reviewing an ECL dashboard on a laptop" fill sizes="(min-width:1280px) 1150px, 100vw" className="object-cover" />
      </Reveal>
    </Section>
  );
}
