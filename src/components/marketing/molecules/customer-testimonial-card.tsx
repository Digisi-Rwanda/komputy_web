import { BlurImage } from "@/components/ui/blur-image";
import type { CustomerTestimonial, RichText } from "@/content/landing/customers";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      height="24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="3"
      viewBox="0 0 24 24"
      width="24"
    >
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}

export function RichTextSpans({ text }: { text: RichText }) {
  return text.map((s, i) => (typeof s === "string" ? s : <strong key={i}>{s.strong}</strong>));
}

const products = {
  partners: {
    name: "Lease Accounting",
    className: "bg-violet-400 text-violet-900",
    icon: (
      <svg className="size-2.5" fill="none" height="32" viewBox="0 0 32 32" width="32">
        <circle cx="27" cy="16" fill="currentColor" r="5" />
        <circle cx="5" cy="16" fill="currentColor" r="5" />
        <circle cx="16" cy="27" fill="currentColor" r="5" />
        <circle cx="16" cy="5" fill="currentColor" r="5" />
      </svg>
    ),
  },
  links: {
    name: "Expected Credit Loss",
    className: "bg-orange-400 text-orange-900",
    icon: (
      <svg className="size-2.5" fill="none" height="10" viewBox="0 0 11 10" width="11">
        <path
          d="M5.5 5.667v-4M5.5 5.667l-3.333 2M5.5 5.667l3.333 2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3.333"
        />
      </svg>
    ),
  },
};

/** Testimonial tile spanning two grid columns; product tags reveal their link on hover. */
export function CustomerTestimonialCard({
  testimonial: t,
  className,
}: {
  testimonial: CustomerTestimonial;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative col-span-2 h-full break-inside-avoid bg-white transition-colors [--accent-color:#000] hover:bg-neutral-50",
        className,
      )}
      style={{ "--accent-color": t.accentColor } as CSSProperties}
    >
      <div className="absolute inset-0 bg-[radial-gradient(100%_100%_at_0%_100%,var(--accent-color),transparent)] opacity-0 transition-opacity group-hover:opacity-10" />
      <div className="relative flex h-full flex-col gap-10 p-4 sm:p-10 sm:pr-9">
        <div className="flex h-7 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={t.company} className={cn(t.logoClassName, "w-auto")} src={t.logo} />
        </div>
        <div className="text-base leading-6 text-neutral-600 [&_strong]:font-semibold [&_strong]:text-neutral-700">
          <p>
            <RichTextSpans text={t.quote} />
          </p>
        </div>
        <div className="flex grow flex-col justify-end">
          <div className="flex items-end justify-between gap-2">
            <div className={cn(t.tagsClassName, "shrink")}>
              <div className="relative flex w-full min-w-0 flex-col items-start gap-1">
                {t.tags.map((tag) => (
                  <a
                    key={tag.href}
                    className="flex min-w-0 max-w-full items-center gap-2 overflow-hidden whitespace-nowrap rounded-lg p-1 text-xs font-medium text-neutral-600 transition-colors duration-100 hover:bg-black/5 active:bg-black/10"
                    href={tag.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <div
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded",
                        products[tag.product].className,
                      )}
                    >
                      {products[tag.product].icon}
                    </div>
                    <div className="relative min-w-0 flex-1">
                      <span className="absolute inset-0 transition-opacity group-hover:opacity-0">
                        {products[tag.product].name}
                      </span>
                      <span className="flex w-full min-w-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="min-w-0 truncate">{tag.label}</span>
                        <ArrowUpRight className="size-3 shrink-0 text-neutral-500" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4 text-right">
              <div className="flex flex-col text-xs">
                <div className="font-medium text-neutral-900">{t.person.name}</div>
                <div className="text-pretty text-neutral-500">{t.person.title}</div>
              </div>
              <BlurImage
                alt={t.person.name}
                className="size-12 rounded-lg border border-black/10"
                height={48}
                loading="lazy"
                src={t.person.avatar}
                width={48}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
