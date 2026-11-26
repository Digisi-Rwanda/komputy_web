"use client";

import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { DotsPattern } from "@/components/marketing/molecules/dots-pattern";
import { ProductIcon, type Product } from "@/components/marketing/molecules/product-icon";
import { outcomesContent, type OutcomesContent } from "@/content/landing/outcomes";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Fragment, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import { AnalyticsGraphic, LinksGraphic, PartnersGraphic } from "./outcome-graphics";

const products: Product[] = ["links", "analytics", "partners"];
const graphics = { links: LinksGraphic, analytics: AnalyticsGraphic, partners: PartnersGraphic };
const styles: Record<Product, { glow: string; icon: string }> = {
  links: { glow: "text-orange-500", icon: "group-data-[active=true]:-translate-y-1.5 group-data-[active=true]:rotate-[10deg]" },
  analytics: { glow: "text-green-400", icon: "group-data-[active=true]:-translate-y-1.5 group-data-[active=true]:rotate-[-10deg]" },
  partners: { glow: "text-purple-600", icon: "group-data-[active=true]:-translate-y-1.5 group-data-[active=true]:rotate-[10deg]" },
};

function ProductLink({
  product,
  href,
  isActive,
  setHovered,
}: {
  product: Product;
  href: string;
  isActive: boolean;
  setHovered: Dispatch<SetStateAction<Product | null>>;
}) {
  return (
    <a
      href={href}
      className="group relative inline-block"
      data-active={isActive}
      onPointerEnter={() => setHovered(product)}
      onPointerLeave={() => setHovered((p) => (p === product ? null : p))}
    >
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 block h-24 w-56 -translate-x-1/2 -translate-y-1/2 mix-blend-screen saturate-[1.25]",
          styles[product].glow,
          "bg-[radial-gradient(closest-side_ellipse,currentColor,black)] opacity-0 transition-opacity duration-500 group-data-[active=true]:opacity-100",
        )}
      />
      <ProductIcon
        product={product}
        className={cn(
          "mx-0.5 inline-flex size-7 -translate-y-0.5 rounded-lg transition-[transform,filter] duration-300 group-data-[active=true]:drop-shadow-md",
          styles[product].icon,
        )}
        iconClassName="size-[1.125rem]"
      />
    </a>
  );
}

/** Scroll-driven manifesto: text un-masks as you scroll; the active outcome (scroll or hover) swaps the floating cards. */
export function Outcomes({ content = outcomesContent }: { content?: OutcomesContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const { isMobile } = useMediaQuery();
  const { scrollYProgress: progress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.5"] });
  const { scrollYProgress: productProgress } = useScroll({
    target: ref,
    offset: isMobile ? ["0.5 end", "end 0.8"] : ["0.75 end", "end 0.6"],
  });
  const [hovered, setHovered] = useState<Product | null>(null);
  const [scrolled, setScrolled] = useState<Product>("links");
  useMotionValueEvent(productProgress, "change", (v) => setScrolled(products[Math.min(Math.floor(3 * v), 2)]));
  const active = hovered || scrolled;

  return (
    <GridSection className="border-y">
      <GridColumn className="border-x px-4 pb-16 pt-32 text-lg sm:pb-32 sm:pt-40">
        <motion.div ref={ref} style={{ "--progress": progress } as unknown as CSSProperties}>
          <div className="relative isolate mx-auto max-w-[530px] translate-y-[calc(var(--progress)*-75px)] bg-white [mask-image:linear-gradient(black_calc(var(--progress)*100%),#0003_calc(var(--progress)*100%+75%))]">
            <div className="space-y-8 text-3xl leading-snug text-neutral-800">
              <p>
                {content.headline[0]}
                <br />
                {content.headline[1]}
              </p>
              <p>
                {content.products.map(({ text, product, href }) => (
                  <Fragment key={product}>
                    {text} <ProductLink product={product} href={href} isActive={active === product} setHovered={setHovered} />{" "}
                  </Fragment>
                ))}
                {content.closing}
              </p>
              {content.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </motion.div>
        <div className="pointer-events-none absolute inset-x-4 inset-y-16 mix-blend-darken" aria-hidden>
          <DotsPattern className="text-neutral-200/80" />
        </div>
        <div className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block">
          {products.map((p) => {
            const Graphic = graphics[p];
            return (
              <div
                key={p}
                className={cn(
                  "absolute inset-0 translate-y-4 opacity-0 transition-[transform,opacity] duration-500",
                  active === p && "translate-y-0 opacity-100",
                )}
              >
                <Graphic />
              </div>
            );
          })}
        </div>
      </GridColumn>
    </GridSection>
  );
}
