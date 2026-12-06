import { Section, SectionHead } from "@/components/atoms/Section";
import { FeatureItem } from "@/components/molecules/FeatureItem";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Counter } from "@/components/motion/Counter";
import { Hl } from "@/components/atoms/Hl";
import { ComparisonTable } from "@/components/organisms/Comparison";
import { problems } from "@/lib/content";

export function Problem() {
  return (
    <Section label="The problem">
      <SectionHead
        title={<ScrubWords className="font-display text-h2">Spreadsheets got you here. They won’t get you <Hl>through audit.</Hl></ScrubWords>}
        intro="Komputy replaces manual models with runs you can explain, review and sign off, in one controlled workspace."
      />
      <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Reveal stagger={0.1} className="flex flex-col gap-10 lg:col-span-5">
          {problems.map((p) => <FeatureItem key={p.title} {...p} />)}
        </Reveal>
        <Reveal className="lg:col-span-7">
          <ComparisonTable />
        </Reveal>
      </div>
      <Reveal className="mt-16 grid border border-coral/40 bg-coral-wash md:grid-cols-[1.6fr_1fr_1fr]">
        <p className="p-8 font-display text-[1.7rem] leading-[1.15] tracking-[-0.035em] lg:p-10">
          Close the quarter with numbers you can defend.
        </p>
        <div className="border-t border-coral/40 p-8 md:border-t-0 md:border-l lg:p-10">
          <p className="font-mono text-[2rem] leading-none">
            <Counter value={10} /> <span className="text-coral">→</span> <Counter value={2} /> days
          </p>
          <p className="mt-3 font-mono text-tag uppercase text-ink-2">Time to close</p>
        </div>
        <div className="border-t border-coral/40 p-8 md:border-t-0 md:border-l lg:p-10">
          <p className="font-mono text-[2rem] leading-none">
            <Counter value={100} suffix="%" />
          </p>
          <p className="mt-3 font-mono text-tag uppercase text-ink-2">Figures traceable</p>
        </div>
      </Reveal>
    </Section>
  );
}
