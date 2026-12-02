import { ProductGlyph } from "@/components/marketing/atoms/product-icon";
import type { ProductCard as Card } from "@/content/landing/products";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

const iconTone: Record<Card["product"], string> = {
  ecl: "bg-brand-600",
  leases: "bg-navy-800",
  "credit-score": "bg-brand-700",
  ifrs17: "bg-navy-600",
};

/**
 * Bento product card: a mint stage with the product vignette (fading into the card at the bottom), then title,
 * status, one line, feature chips and a footer (CTA or waitlist form).
 */
export function ProductCard({
  card,
  vignette,
  sampleNote,
  footer,
  className,
}: {
  card: Card;
  vignette: ReactNode;
  sampleNote: string;
  footer: ReactNode;
  className?: string;
}) {
  const live = card.status === "live";
  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-[28px] bg-pure-white p-[clamp(0.75rem,1.2vw,1.125rem)] shadow-[0_1px_2px_rgba(11,45,77,0.04),0_12px_32px_-20px_rgba(11,45,77,0.25)] ring-1 ring-navy-900/[0.06] transition-[transform,box-shadow] duration-300 ease-out hover:shadow-[0_1px_2px_rgba(11,45,77,0.04),0_24px_48px_-24px_rgba(11,45,77,0.35)] motion-safe:hover:-translate-y-0.5",
        className,
      )}
    >
      <div className="relative flex min-h-[clamp(240px,22vw,320px)] flex-1 items-center justify-center overflow-hidden rounded-[20px] bg-mint-50 px-[clamp(1rem,3vw,2.5rem)] py-8 [mask-image:linear-gradient(to_bottom,black_78%,transparent)]">
        <div aria-hidden className="w-full">
          {vignette}
        </div>
        <span className="absolute left-4 top-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy-400">
          {sampleNote}
        </span>
      </div>

      <div className="flex flex-col px-[clamp(0.5rem,1.2vw,1.25rem)] pb-[clamp(0.5rem,1vw,1rem)] pt-5">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg text-pure-white",
              iconTone[card.product],
            )}
          >
            <ProductGlyph product={card.product} className="size-3.5" />
          </span>
          <h3 className="text-[clamp(1.15rem,1rem+0.4vw,1.4rem)] font-semibold tracking-tight text-navy-900">
            {card.title}
          </h3>
          <span
            className={cn(
              "ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
              live
                ? "bg-mint-100 text-brand-700"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                live ? "bg-brand-500" : "bg-amber-500",
              )}
            />
            {live ? "Live" : "Coming soon"}
          </span>
        </div>
        <p className="mt-2.5 text-[15px] leading-relaxed text-navy-600">
          {card.description}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {card.chips.map((c) => (
            <li
              key={c}
              className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-navy-700 ring-1 ring-navy-900/[0.05]"
            >
              <Check className="size-3 text-brand-600" strokeWidth={3} />
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">{footer}</div>
      </div>
    </article>
  );
}
