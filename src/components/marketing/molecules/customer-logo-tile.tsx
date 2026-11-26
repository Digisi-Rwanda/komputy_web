import { ArrowUpRight } from "@/components/marketing/molecules/customer-testimonial-card";
import type { CustomerLogo } from "@/content/landing/customers";

/** Logo cell that reveals the customer's short link on hover. */
export function CustomerLogoTile({ logo }: { logo: CustomerLogo }) {
  return (
    <div className="group relative flex size-full items-center bg-white px-4 py-8">
      <div className="relative mx-auto h-8 w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={logo.name} className="absolute inset-0 size-full object-contain" loading="lazy" src={logo.logo} />
      </div>
      <a
        className="absolute right-4 top-5 flex translate-y-1 items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 opacity-0 ring ring-black/5 transition-[opacity,transform] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
        href={`https://${logo.shortLink}`}
        target="_blank"
      >
        {logo.shortLink}
        <div className="shrink-0 rounded-full bg-neutral-200 p-1 text-neutral-500">
          <ArrowUpRight className="size-2" />
        </div>
      </a>
    </div>
  );
}
