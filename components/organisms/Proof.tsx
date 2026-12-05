import Image from "next/image";
import { Section } from "@/components/atoms/Section";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { proofStats } from "@/lib/content";

export function Proof() {
  return (
    <Section id="proof" tone="navy" label="Proof">
      <Eyebrow className="text-blue-soft">Proof</Eyebrow>
      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 className="font-display text-h2 text-blue-soft lg:col-span-7">
          Built with the people <span className="text-white">who audit</span> these numbers.
        </h2>
        <p className="max-w-[46ch] text-lead text-white/75 lg:col-span-5">
          Komputy was built in Kigali by practising IFRS specialists, and is tested every quarter against real portfolios and real audits.
        </p>
      </div>
      <Reveal stagger={0.12} className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
        {proofStats.map((s) => (
          <div key={s.title} className="border-b border-white/20 pb-8">
            <p className="font-display text-[clamp(3.2rem,5.5vw,4.8rem)] leading-none tracking-[-0.05em] text-blue-soft">
              <Counter value={s.value} suffix={s.suffix} />
            </p>
            <h3 className="mt-4 font-display text-h3">{s.title}</h3>
            <p className="mt-2 max-w-[30ch] font-mono text-[0.78rem] leading-relaxed text-white/65">{s.text}</p>
          </div>
        ))}
      </Reveal>
      <Reveal className="relative mt-14 aspect-[16/7] overflow-hidden border border-white/15">
        {/* shortcut: AI-generated placeholder photo from the design; replace with a real team photo */}
        <Image src="/images/proof/team.webp" alt="Two finance professionals reviewing an ECL dashboard on a laptop" fill sizes="(min-width:1280px) 1150px, 100vw" className="object-cover" />
      </Reveal>
    </Section>
  );
}
