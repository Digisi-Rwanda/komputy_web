import { LogoMark } from "@/components/marketing/atoms/logo-mark";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { pricingTestimonials } from "@/content/pages/pricing";
import { Quote } from "lucide-react";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

/**
 * Testimonials: a mint-250 sheet (rounded top over the section above) with quote cards moving right to left in a
 * loop, faded edges. Pauses on hover and keyboard focus; static and wrapped for reduced motion.
 */
export function Testimonials({
  content = pricingTestimonials,
}: {
  content?: typeof pricingTestimonials;
}) {
  return (
    <section className="relative z-10 -mt-[clamp(24px,3vw,40px)] overflow-hidden rounded-t-[clamp(24px,3vw,40px)] bg-mint-250 pb-[clamp(5rem,9vw,9rem)] pt-[clamp(4rem,8vw,7rem)] shadow-[0_-16px_40px_-28px_rgba(11,45,77,0.3)]">
      <SiteContainer>
        <SlideUp className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
            {content.title}{" "}
            <span className="italic text-brand-800">{content.accent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[34rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.2rem)] leading-relaxed text-navy-600">
            {content.description}
          </p>
        </SlideUp>
      </SiteContainer>

      <div className="group mt-[clamp(2.5rem,4vw,4rem)] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] focus-within:[&>div]:[animation-play-state:paused]">
        <div className="flex w-max motion-safe:animate-logo-marquee motion-safe:[animation-duration:70s] motion-safe:group-hover:[animation-play-state:paused] motion-reduce:w-full">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 gap-[clamp(1rem,1.5vw,1.5rem)] pr-[clamp(1rem,1.5vw,1.5rem)] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-4 motion-reduce:[&:nth-child(2)]:hidden"
            >
              {content.items.map((t) => (
                <li
                  key={t.name}
                  className="flex w-[min(400px,82vw)] shrink-0 flex-col rounded-[24px] bg-pure-white p-[clamp(1.5rem,2vw,2rem)] shadow-[0_16px_40px_-28px_rgba(11,45,77,0.35)] ring-1 ring-navy-900/[0.05]"
                >
                  <Quote className="size-7 fill-brand-500/15 text-brand-600" />
                  <blockquote className="mt-4 flex-1 text-pretty text-[clamp(1rem,0.95rem+0.2vw,1.15rem)] leading-relaxed text-navy-900">
                    {t.quote}
                  </blockquote>
                  <div className="mt-6 flex items-center gap-3 border-t border-navy-900/[0.06] pt-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-pure-white">
                      {initials(t.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {t.name}
                      </p>
                      <p className="truncate text-xs text-navy-500">{t.role}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 text-navy-400">
                      <LogoMark mark={t.mark} className="size-5" />
                      <span className="hidden text-xs font-semibold sm:inline">
                        {t.company}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
