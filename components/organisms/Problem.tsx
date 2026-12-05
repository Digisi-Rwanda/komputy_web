import { Section, SectionHead } from "@/components/atoms/Section";
import { FeatureItem } from "@/components/molecules/FeatureItem";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Counter } from "@/components/motion/Counter";
import { problems } from "@/lib/content";

export function Problem() {
  return (
    <Section label="The problem">
      <SectionHead
        title={<ScrubWords className="font-display text-h2">Quarter-end shouldn’t depend on one spreadsheet.</ScrubWords>}
        intro="Komputy replaces manual models with runs you can explain, review and sign off."
      />
      <Reveal stagger={0.1} className="mt-20 grid gap-12 md:grid-cols-3 md:gap-0">
        {problems.map((p, i) => (
          <div key={p.title} className={i ? "md:border-l md:border-line md:pl-10" : "md:pr-10"}>
            <FeatureItem {...p} />
          </div>
        ))}
      </Reveal>
      <Reveal className="mt-20 grid border border-line-blue bg-wash md:grid-cols-[1.6fr_1fr_1fr]">
        <p className="p-8 font-display text-[1.7rem] leading-[1.15] tracking-[-0.035em] lg:p-10">
          Close the quarter with numbers you can defend.
        </p>
        <div className="border-t border-line-blue p-8 md:border-t-0 md:border-l lg:p-10">
          <p className="font-mono text-[2rem] leading-none">
            <Counter value={10} /> → <Counter value={2} /> days
          </p>
          <p className="mt-3 font-mono text-tag uppercase text-ink-2">Time to close</p>
        </div>
        <div className="border-t border-line-blue p-8 md:border-t-0 md:border-l lg:p-10">
          <p className="font-mono text-[2rem] leading-none">
            <Counter value={100} suffix="%" />
          </p>
          <p className="mt-3 font-mono text-tag uppercase text-ink-2">Figures traceable</p>
        </div>
      </Reveal>
    </Section>
  );
}
