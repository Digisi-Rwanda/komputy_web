import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SectionHeading } from "@/components/marketing/atoms/section-heading";
import { StatCounter } from "@/components/marketing/molecules/count-up";
import { Globe } from "@/components/marketing/molecules/globe";
import { scaleStats } from "@/content/landing/scale-stats";

/** "Built to scale": counting stats beside a rotating globe of live-looking events. */
export function ScaleStats({ content = scaleStats }: { content?: typeof scaleStats }) {
  return (
    <GridSection className="border-y bg-neutral-50">
      <GridColumn className="border-x py-24 sm:border-r-0">
        <div className="relative mx-auto flex w-full max-w-screen-lg flex-col px-4 md:flex-row md:gap-10 md:pl-8 lg:gap-20 lg:pl-12">
          <div className="relative z-10 flex flex-col justify-between gap-10 text-center md:max-w-[304px] md:gap-8 md:py-12 md:text-left">
            <SectionHeading className="-mt-4 md:mt-0" title={content.title} description={content.description} />
            <div className="flex flex-col gap-8">
              {content.stats.map((s) => (
                <StatCounter key={s.label} label={s.label} value={s.value} duration={content.duration} numberFormatOptions={s.format} suffix={s.suffix} />
              ))}
            </div>
          </div>
          <div className="inset-x-0 -top-20 order-first -mb-12 -mt-24 hidden h-[496px] grow [mask-image:linear-gradient(black_90%,transparent)] sm:block md:relative md:inset-x-auto md:top-auto md:order-none md:-m-[8%] md:h-full">
            <Globe
              className="h-full sm:h-[720px]"
              markers={content.globe.markers}
              maxEvents={content.globe.maxEvents}
              markerColor={content.globe.markerColor}
              markerElevation={content.globe.markerElevation}
              markerSize={content.globe.markerSize}
              initialPhi={-2.4}
            />
          </div>
        </div>
      </GridColumn>
    </GridSection>
  );
}
