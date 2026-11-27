import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SectionHeading } from "@/components/marketing/atoms/section-heading";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { Monogram, Wordmark } from "@/components/marketing/molecules/institution-mark";
import { customerProofContent, type CustomerProofContent } from "@/content/landing/customer-proof";
import { cn } from "@/lib/utils";

/** Home `#customers`: one logo row, then each featured result as a card holding the whole story. */
export function CustomerProof({ content = customerProofContent }: { content?: CustomerProofContent }) {
  return (
    <GridSection id="customers" className="scroll-mt-14 border-y">
      <GridColumn className="border-x">
        <div className="px-4 pt-16 sm:px-10 sm:pt-24">
          <span className="text-xs font-medium text-neutral-600">{content.label}</span>
          <SectionHeading title={content.title} className="mt-3" />
        </div>
        <ul className="border-grid-border mt-12 grid grid-cols-2 border-y sm:grid-cols-3 lg:grid-cols-6">
          {content.logos.map((name) => (
            <li key={name} className="border-grid-border flex h-20 items-center justify-center px-3 lg:[&:not(:last-child)]:border-r">
              <Wordmark name={name} className="whitespace-normal text-sm text-neutral-500" markClassName="bg-neutral-500" />
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 gap-4 px-4 py-16 sm:px-10 sm:pb-24 md:grid-cols-3">
          {content.stories.map((s, i) => (
            <SlideUp
              key={s.company}
              delay={i * 80}
              className="flex flex-col rounded-xl border border-neutral-200 bg-white p-6 transition-shadow duration-200 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <Monogram name={s.company} className={cn("size-9 rounded-lg text-xs", s.gradientClassName)} />
                <span className="text-sm font-medium text-neutral-900">{s.company}</span>
              </div>
              <p className="font-display mt-8 text-4xl font-medium text-neutral-900">{s.figure}</p>
              <p className="mt-1 text-sm text-neutral-500">{s.figureLabel}</p>
              <blockquote className="mt-8 grow text-pretty text-neutral-700">&ldquo;{s.quote}&rdquo;</blockquote>
              <p className="mt-6 text-sm">
                <span className="font-medium text-neutral-900">{s.name}</span>
                <span className="text-neutral-500"> &middot; {s.role}</span>
              </p>
            </SlideUp>
          ))}
        </div>
      </GridColumn>
    </GridSection>
  );
}
