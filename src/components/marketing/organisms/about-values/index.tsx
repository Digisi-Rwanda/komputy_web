import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { aboutValuesContent } from "@/content/pages/about";

/** About page opener: mission headline, the 4 values as small cards and the FSC backing line. */
export function AboutValues({ content = aboutValuesContent }: { content?: typeof aboutValuesContent }) {
  return (
    <GridSection className="border-b" id="values">
      <GridColumn className="border-x">
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(black,transparent)]">
          <GridPattern cellSize={60} className="text-neutral-200" />
        </div>
        <div className="relative px-4 pb-16 pt-20 sm:px-10 sm:pt-28">
          <SlideUp className="max-w-2xl">
            <h1 className="text-balance font-display text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15]">{content.title}</h1>
            <p className="mt-5 text-pretty text-base text-neutral-500 sm:text-xl">{content.description}</p>
          </SlideUp>
          <SlideUp delay={150} className="mt-14">
            <h2 className="text-sm font-medium text-neutral-900">{content.valuesTitle}</h2>
            <div className="mt-4 grid grid-cols-1 overflow-hidden rounded-xl border border-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
              {content.values.map((v, i) => (
                <div key={v.title} className="-mb-px -mr-px border-b border-r border-neutral-200 bg-white p-6">
                  <span className="font-mono text-xs text-neutral-400">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-sm font-medium text-neutral-900">{v.title}</h3>
                  <p className="mt-2 text-sm text-neutral-500">{v.description}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-neutral-500">{content.backedBy}</p>
          </SlideUp>
        </div>
      </GridColumn>
    </GridSection>
  );
}
