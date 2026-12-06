import { ButtonLink } from "@/components/atoms/Button";
import { Section } from "@/components/atoms/Section";
import { RiseOnView } from "@/components/motion/RiseOnView";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { cta } from "@/lib/content";

type Props = {
  title?: string;
  /** product slug carried into sign-up (SITE_STRUCTURE §4.3) */
  product?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  eyebrow?: string;
  sub?: string;
};

/** Blue closing band used at the bottom of every marketing page. */
export function CtaBand({ title = "Run your next provision on Komputy.", product, primary, secondary, eyebrow, sub }: Props) {
  const p = primary ?? { label: "Start free trial", href: cta.trial(product) };
  const s = secondary ?? { label: "Book a demo", href: cta.demo };
  return (
    <Section tone="blue" label="Get started" inner="py-[90px] lg:py-[110px]">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div>
          {eyebrow && <Eyebrow className="mb-5 text-on-brand">{eyebrow}</Eyebrow>}
          <RiseOnView className="max-w-[18ch] font-display text-h2 text-on-brand">{title}</RiseOnView>
          {sub && <p className="mt-5 max-w-[46ch] text-lead text-on-brand/80">{sub}</p>}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={p.href} variant="light" arrow>{p.label}</ButtonLink>
          <ButtonLink href={s.href} variant="outline-light">{s.label}</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
