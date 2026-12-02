import { LinkedIn } from "@/components/icons/linkedin";
import { Twitter } from "@/components/icons/twitter";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { ProductBadge } from "@/components/marketing/atoms/product-icon";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import {
  footerContent,
  type FooterContent,
  type FooterLink,
} from "@/content/landing/footer";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const socialIcons = { twitter: Twitter, linkedin: LinkedIn };
const link =
  "flex items-center gap-2 text-[15px] text-navy-800 transition-colors hover:text-navy-950";

function Column({ title, items }: { title: string; items: FooterLink[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-navy-950">{title}</h3>
      <ul role="list" className="mt-4 flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.name}>
            <a href={item.href} target={item.target} className={link}>
              {item.product && <ProductBadge product={item.product} />}
              {item.name}
              {item.target && <ArrowUpRight className="size-3.5" />}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Site footer: a mid-teal panel (between the hero mint and the navy CTA) with rounded top corners that overlap the
 * section above, so the corners show its colour. Updates block on top, then logo + link columns, then the status row.
 */
export function SiteFooter({
  content = footerContent,
}: {
  content?: FooterContent;
}) {
  const linkedin = content.social.find((s) => s.icon === "linkedin");
  return (
    <footer className="relative z-10 -mt-[clamp(24px,3vw,40px)] rounded-t-[clamp(24px,3vw,40px)] bg-mint-400 text-navy-900">
      <SiteContainer className="pb-10 pt-[clamp(4rem,7vw,6.5rem)]">
        {/* updates */}
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <h2 className="font-display text-balance text-[clamp(2rem,1.3rem+2vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-navy-950">
            {content.updates.title}{" "}
            <span className="italic text-brand-800">
              {content.updates.accent}
            </span>
          </h2>
          <p className="mt-5 max-w-[34rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.15rem)] leading-relaxed text-navy-800">
            {content.updates.description}
          </p>
          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <a
              href={content.updates.primary.href}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy-900 px-6 text-[15px] font-semibold text-pure-white transition-all hover:bg-navy-800 hover:ring-4 hover:ring-navy-900/15"
            >
              {content.updates.primary.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            {linkedin && (
              <a
                href={linkedin.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-pure-white/45 px-6 text-[15px] font-semibold text-navy-900 ring-1 ring-inset ring-navy-900/10 transition-colors hover:bg-pure-white/70"
              >
                <LinkedIn className="size-4" />
                Follow on LinkedIn
              </a>
            )}
          </div>
        </div>

        <div className="mt-[clamp(3.5rem,6vw,5rem)] h-px bg-navy-900/15" />

        {/* brand + links */}
        <div className="mt-[clamp(2.5rem,4vw,3.5rem)] grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <div className="flex flex-col gap-5">
            <a href={content.homeHref} className="block max-w-fit">
              <span className="sr-only">Komputy home</span>
              <KomputyLogo className="[&>span:last-child]:text-2xl [&_svg]:size-10" />
            </a>
            <p className="max-w-[22rem] text-[15px] leading-relaxed text-navy-800">
              {content.tagline}
            </p>
            <div className="flex items-center gap-2">
              {content.social.map(({ name, href, icon }) => {
                const Icon = socialIcons[icon];
                return (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex size-10 items-center justify-center rounded-full bg-navy-900 text-pure-white transition-colors hover:bg-brand-800"
                  >
                    <span className="sr-only">{name}</span>
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:justify-items-end [&>div]:lg:min-w-[9rem]">
            <Column title="Product" items={content.product} />
            <Column title="Company" items={content.company} />
            <Column title="Resources" items={content.resources} />
            <Column title="Legal" items={content.legal} />
          </div>
        </div>

        {/* status row */}
        <div className="mt-[clamp(3rem,5vw,4.5rem)] flex flex-col gap-4 border-t border-navy-900/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={content.status.href}
            className="group flex max-w-fit items-center gap-2 rounded-full bg-pure-white/45 py-1.5 pl-2.5 pr-3 ring-1 ring-inset ring-navy-900/10 transition-colors hover:bg-pure-white/70"
          >
            <span className="relative size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand-600 group-hover:animate-none motion-reduce:animate-none" />
              <span className="absolute inset-0 rounded-full bg-brand-700" />
            </span>
            <span className="text-xs font-semibold text-navy-900">
              {content.status.label}
            </span>
          </a>
          <p className="text-xs font-medium text-navy-700">
            {content.poweredBy}
          </p>
          <p className="text-xs font-medium text-navy-700">
            © {new Date().getFullYear()} {content.copyright}
          </p>
        </div>
      </SiteContainer>
    </footer>
  );
}
