import { cn } from "@/lib/utils";
import { DotsPattern } from "./dots-pattern";

export type Testimonial = {
  quote: string;
  company: string;
  logo: string;
  name: string;
  title: string;
  avatar: string;
  /** Optional customer-story link, rendered as "Read the story". */
  story?: string;
  colorClassName?: string;
};

/** Dotted-background quote row closing a product section: quote left, company logo + person right. */
export function TestimonialQuote({ testimonial: t }: { testimonial: Testimonial }) {
  return (
    <div className="border-grid-border relative border-b px-12 py-14">
      <div className="absolute inset-4">
        <DotsPattern className="text-neutral-200/80" />
      </div>
      <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:items-start lg:gap-12">
        <div>
          <p className="text-pretty bg-gradient-to-b from-black/60 to-black bg-clip-text text-center text-lg text-transparent sm:text-left sm:text-xl md:text-2xl">
            “{t.quote}”
          </p>
          {t.story && (
            <a
              href={t.story}
              className={cn(
                "mx-auto mt-4 flex h-8 max-w-fit items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-2 py-2 text-sm font-medium shadow-sm transition-all hover:border-neutral-400 hover:ring-4 hover:ring-neutral-200 sm:mx-0",
                t.colorClassName ?? "text-orange-600",
              )}
            >
<svg className="size-4" viewBox="0 0 18 18">
                <g fill="currentColor">
                  <path d="m9,15.051c.17,0,.339-.045.494-.134.643-.371,1.732-.847,3.141-.845.899.001,1.667.197,2.27.435.648.255,1.344-.24,1.344-.937V4.487c0-.354-.181-.68-.486-.86-.637-.376-1.726-.863-3.14-.863-1.89,0-3.198.872-3.624,1.182" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  <path d="m13.9962,6.9204c-.4133-.0954-.8729-.1564-1.3732-.1564s-.9599.0611-1.3731.1567" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  <path d="m13.9962,10.4204c-.4133-.0954-.8729-.1564-1.3732-.1564s-.9599.0611-1.3731.1567" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  <path d="m9,15.051c-.17,0-.339-.045-.494-.134-.643-.371-1.732-.847-3.141-.845-.899.001-1.667.197-2.27.435-.648.255-1.344-.237-1.344-.933V4.484c0-.354.181-.676.486-.856.637-.376,1.726-.863,3.14-.863,1.89,0,3.198.872,3.624,1.182h0v11.104h-.001Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                </g>
              </svg>
              Read the story
            </a>
          )}
        </div>
        <div className="flex min-w-36 shrink-0 flex-col items-center text-center sm:items-end sm:text-right">
          <div className="relative h-7 w-full py-2">
            <img
              src={t.logo}
              alt={`${t.company} logo`}
              draggable={false}
              className="absolute inset-0 size-full object-contain object-center blur-0 sm:object-right"
            />
          </div>
          <span className="mt-4 text-sm font-semibold text-neutral-600">{t.name}</span>
          <span className="text-xs font-medium text-neutral-500">
            {t.title} at {t.company}
          </span>
          <img src={t.avatar} alt={t.name} width={64} height={64} className="mt-4 size-8 rounded-full border border-neutral-200 blur-0" />
        </div>
      </div>
    </div>
  );
}
