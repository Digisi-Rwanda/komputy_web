import { LogoMark } from "@/components/marketing/atoms/logo-mark";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { cn } from "@/lib/utils";
import {
  customerLogosContent,
  type CustomerLogosContent,
  type LogoMark as Mark,
} from "@/content/landing/customer-proof";

function Logo({ name, mark }: { name: string; mark: Mark }) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 text-navy-400 transition-colors duration-300 hover:text-navy-800">
      <LogoMark mark={mark} className="size-7" />
      <span className="whitespace-nowrap text-[clamp(1rem,0.9rem+0.35vw,1.3rem)] font-semibold tracking-tight">
        {name}
      </span>
    </li>
  );
}

/**
 * Customer logos: a white rounded strip that overlaps the bottom of the hero, logos moving right to left in an
 * endless loop with faded edges. Pauses on hover; static and centred for reduced motion.
 */
export function CustomerProof({
  content = customerLogosContent,
  overlap = true,
}: {
  content?: CustomerLogosContent;
  /** Pull up over the hero's bottom edge (home). Off: sits on its own mint-250 band (pricing, under the plans). */
  overlap?: boolean;
}) {
  // Two identical halves so translating by -50% loops without a jump; each half repeats the set to cover wide screens.
  const half = [...content.logos, ...content.logos];
  return (
    // mint-250 only below the overlap (where the hero ends), continuing the hero fade; room below for the products arc
    <div
      className={cn(
        "relative z-10 pb-[clamp(3rem,6vw,6rem)]",
        overlap
          ? "-mt-[clamp(3rem,5vw,4.5rem)] bg-[linear-gradient(to_bottom,transparent_clamp(3rem,5vw,4.5rem),theme(colors.mint.250)_0)]"
          : "bg-mint-250 pt-[clamp(2.5rem,4vw,4rem)]",
      )}
    >
      <SiteContainer>
        <section
          aria-label={content.label}
          className="rounded-[clamp(20px,2vw,28px)] bg-pure-white py-[clamp(1.5rem,2.5vw,2.25rem)] shadow-[0_1px_2px_rgba(11,45,77,0.04),0_20px_48px_-28px_rgba(11,45,77,0.35)] ring-1 ring-navy-900/[0.06]"
        >
          <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
            {content.label}
          </p>
          <div className="group mt-[clamp(1rem,2vw,1.5rem)] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className="flex w-max motion-safe:animate-logo-marquee motion-safe:group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:justify-center">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  aria-hidden={copy === 1}
                  className="flex shrink-0 items-center gap-[clamp(2.5rem,5vw,4.5rem)] pr-[clamp(2.5rem,5vw,4.5rem)] motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:[&>li:nth-child(n+7)]:hidden motion-reduce:[&:nth-child(2)]:hidden"
                >
                  {half.map((l, i) => (
                    <Logo key={`${l.name}-${i}`} {...l} />
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
      </SiteContainer>
    </div>
  );
}
