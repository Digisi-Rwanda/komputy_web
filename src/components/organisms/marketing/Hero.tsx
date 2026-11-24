import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { HeroGradient } from "@/components/atoms/HeroGradient";
import { WordReveal } from "@/components/atoms/WordReveal";
import { FadeIn } from "@/components/atoms/FadeIn";
import { hero } from "@/data/content";
import { ProductWindow } from "@/components/organisms/marketing/ProductWindow";

/** L1: eyebrow, headline, CTAs and ticks on the left; the live product window on the right (Platform Blueprint hero). */
export function Hero() {
  return (
    <section aria-label="Introduction" className="relative overflow-hidden">
      <div className="relative mx-auto max-w-site border-x border-line">
        <div aria-hidden className="bg-blueprint fade-y absolute inset-0 opacity-50" />
        <div className="relative grid items-center gap-10 px-4 pb-14 pt-16 sm:px-8 md:pt-24 lg:grid-cols-[1fr_1.25fr] lg:px-12">
          <div className="flex flex-col items-start gap-6">
            <FadeIn><p className="text-micro font-semibold tracking-[0.14em] text-accent">{hero.eyebrow}</p></FadeIn>
            <WordReveal text={hero.title} className="max-w-xl text-[40px] font-semibold leading-[1.08] tracking-[-0.03em] text-fg sm:text-[52px]" />
            <FadeIn delay={250}><p className="max-w-lg text-body text-fg-body md:text-body-lg">{hero.sub}</p></FadeIn>
            <FadeIn delay={350} className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href={hero.primary.href}>{hero.primary.label}</Link></Button>
              <Button asChild size="lg" variant="secondary"><Link href={hero.secondary.href}>{hero.secondary.label}</Link></Button>
            </FadeIn>
            <FadeIn delay={450}>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-micro text-fg-muted">
                {hero.checks.map((c) => <li key={c} className="flex items-center gap-1.5"><span aria-hidden className="text-positive">✓</span>{c}</li>)}
              </ul>
            </FadeIn>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute -inset-8 overflow-hidden opacity-90 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000_40%,transparent_100%)]"><HeroGradient /></div>
            <ProductWindow />
          </div>
        </div>
      </div>
    </section>
  );
}
