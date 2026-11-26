import { CountUp } from "@/components/marketing/molecules/count-up";
import { Globe } from "@/components/marketing/molecules/globe";
import { enterpriseAttribution, type EnterpriseAttributionContent } from "@/content/pages/enterprise";

export function EnterpriseAttribution({ content = enterpriseAttribution }: { content?: EnterpriseAttributionContent }) {
  return (
    <div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-y bg-neutral-50">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto border-x py-24">
        <div className="relative mx-auto flex w-full max-w-screen-lg flex-col px-4 md:flex-row md:gap-10 md:pl-8 lg:gap-20 lg:pl-12">
          <div className="relative z-10 flex flex-col justify-between gap-12 text-center md:max-w-[304px] md:gap-16 md:py-12 md:text-left">
            <div className="-mt-4 md:mt-0">
              <h2 className="font-display text-3xl font-medium text-neutral-900 sm:text-4xl">{content.title}</h2>
              <p className="mt-2 text-pretty text-lg text-neutral-500">{content.description}</p>
              <a
                className="mx-auto max-w-fit whitespace-nowrap border px-5 py-2 font-medium shadow-sm transition-all hover:ring-4 hover:ring-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-500 disabled:cursor-not-allowed disabled:hover:ring-0 disabled:border-neutral-200 border-neutral-200 bg-white hover:border-neutral-400 text-neutral-800 mt-4 block w-fit rounded-lg text-sm md:mx-[unset]"
                href={content.cta.href}
              >
                {content.cta.label}
              </a>
            </div>
            <div className="flex flex-col gap-8">
              {content.stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center justify-center space-y-2 md:items-start">
                  <span className="text-sm uppercase text-neutral-500">{s.label}</span>
                  <CountUp value={s.value} duration={content.duration} numberFormatOptions={s.format} className="font-mono text-2xl font-medium text-purple-900" />
                </div>
              ))}
            </div>
          </div>
          <div className="relative order-first -mt-12 h-[280px] w-full sm:h-[400px] md:order-none md:-m-[8%] md:h-full md:w-auto md:grow [mask-image:linear-gradient(black_90%,transparent)]">
            <Globe
              className="h-full md:h-[720px]"
              showOnMobile
              initialPhi={-2.2}
              markers={content.globe.markers}
              markerColor={content.globe.markerColor}
              markerSize={content.globe.markerSize}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
