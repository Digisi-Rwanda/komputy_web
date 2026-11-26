import { cn } from "@/lib/utils";
import { enterpriseTestimonials, type EnterpriseTestimonialContent } from "@/content/pages/enterprise";

/** Centered single-quote band. `px-4 py-24` by default, `py-20` for the middle band. */
export function EnterpriseTestimonial({
  content = enterpriseTestimonials.kivu,
  className = "px-4 py-24",
}: {
  content?: EnterpriseTestimonialContent;
  className?: string;
}) {
  const t = content;
  return (
    <div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-y">
      <div className={cn("max-w-grid-width border-grid-border relative z-0 mx-auto border-x", className)}>
        <div className="flex flex-col items-center">
          <div className="relative mb-6 h-6 w-full py-2">
            <span className="block text-center text-sm font-semibold uppercase tracking-wide text-neutral-500">{t.company}</span>
          </div>
          <div className="max-w-2xl text-balance bg-gradient-to-b from-neutral-600 to-neutral-800 bg-clip-text py-2 text-center text-lg text-transparent sm:text-xl md:text-2xl [&_strong]:font-medium [&_strong]:text-neutral-700">
            <p>{t.quote}</p>
          </div>
          <span aria-hidden="true" className="mt-3 flex size-12 items-center justify-center rounded-full bg-neutral-200 text-sm font-semibold text-neutral-700">{t.initials}</span>
          <span className="mt-4 text-sm font-semibold text-neutral-600">{t.name}</span>
          <span className="mt-1 text-sm font-medium text-neutral-500">
            {t.role}, {t.company}
          </span>
          <a href={t.story.href} target={t.story.target} className="mx-auto mt-7 flex h-8 max-w-fit items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-2 py-2 text-sm font-medium text-blue-600 shadow-sm transition-all hover:border-neutral-400 hover:ring-4 hover:ring-neutral-200">
            <svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" className="size-4">
              <g fill="currentColor">
                <path d="m9,15.051c.17,0,.339-.045.494-.134.643-.371,1.732-.847,3.141-.845.899.001,1.667.197,2.27.435.648.255,1.344-.24,1.344-.937V4.487c0-.354-.181-.68-.486-.86-.637-.376-1.726-.863-3.14-.863-1.89,0-3.198.872-3.624,1.182" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                <path d="m13.9962,6.9204c-.4133-.0954-.8729-.1564-1.3732-.1564s-.9599.0611-1.3731.1567" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                <path d="m13.9962,10.4204c-.4133-.0954-.8729-.1564-1.3732-.1564s-.9599.0611-1.3731.1567" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                <path d="m9,15.051c-.17,0-.339-.045-.494-.134-.643-.371-1.732-.847-3.141-.845-.899.001-1.667.197-2.27.435-.648.255-1.344-.237-1.344-.933V4.484c0-.354.181-.676.486-.856.637-.376,1.726-.863,3.14-.863,1.89,0,3.198.872,3.624,1.182h0v11.104h-.001Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </g>
            </svg>
            {t.story.label}
          </a>
        </div>
      </div>
    </div>
  );
}
