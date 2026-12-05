import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Section } from "@/components/atoms/Section";
import { RiseLines } from "@/components/motion/RiseLines";
import { Reveal } from "@/components/motion/Reveal";

/** Standard inner-page header: eyebrow, masked-rise H1 (the page's only h1), intro in the offset column. */
export function PageIntro({ eyebrow, title, intro, children, inner }: { eyebrow: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode; inner?: string }) {
  return (
    <Section marks={false} label={eyebrow} inner={inner ?? "pt-16 pb-16 lg:pt-24 lg:pb-20"}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <RiseLines className="font-display text-display lg:col-span-7">{title}</RiseLines>
        {intro && (
          <Reveal delay={0.6} className="max-w-[44ch] text-lead text-ink-2 lg:col-span-5 lg:pb-3">
            {intro}
          </Reveal>
        )}
      </div>
      {children}
    </Section>
  );
}
