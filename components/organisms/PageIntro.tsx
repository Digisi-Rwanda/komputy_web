import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Section } from "@/components/atoms/Section";
import { RiseLines } from "@/components/motion/RiseLines";
import { Reveal } from "@/components/motion/Reveal";

/** Standard inner-page header: eyebrow, masked-rise H1 (the page's only h1), intro in the offset column. */
export function PageIntro({ eyebrow, title, intro, children, inner }: { eyebrow: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode; inner?: string }) {
  return (
    <Section label={eyebrow} inner={inner ?? "pt-12 pb-12 lg:pt-16 lg:pb-14"}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <RiseLines className="font-display text-intro lg:col-span-7">{title}</RiseLines>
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
