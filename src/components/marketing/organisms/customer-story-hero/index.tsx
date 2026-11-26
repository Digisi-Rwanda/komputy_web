import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { StoryStatsOverlay } from "@/components/marketing/organisms/customer-story-hero/stats-overlay";
import { Wordmark } from "@/components/marketing/molecules/institution-mark";
import type { CustomerStory } from "@/content/pages/customer-stories";

/** Case-study header: breadcrumb, wordmark, title, stats, and colour cover panel with animated stat overlay. */
export function CustomerStoryHero({ story }: { story: CustomerStory }) {
  return (
    <GridSection className="border-b">
      <GridColumn className="px-4 pb-5 pt-16 sm:px-5 sm:pt-20">
        <div className="border-grid-border pointer-events-none absolute inset-0 border-x [mask-image:linear-gradient(transparent,black)]" />
        <div className="relative">
          <div className="flex items-center gap-1 text-xs text-neutral-500">
            <a className="transition-colors hover:text-neutral-800" href={story.breadcrumb.href}>
              {story.breadcrumb.label}
            </a>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-right size-3 text-neutral-400"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
            <span>{story.company}</span>
          </div>
          <div className="mt-10 max-w-[540px]">
            <Wordmark name={story.company} className="h-8 text-xl text-neutral-900" markClassName="size-8 text-xs" />
            <h1 className="font-display mt-8 text-pretty text-[2rem] font-medium leading-[1.2] tracking-[-0.02em] text-neutral-900">
              {story.title}
            </h1>
            <p className="mt-2 text-base text-neutral-700">{story.description}</p>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-[72px] gap-y-4 sm:hidden">
            {story.stats.map((s) => (
              <div key={s.label} className="flex flex-col">
                <p className="text-lg tracking-[-0.02em] text-neutral-800">{s.value}</p>
                <p className="text-sm font-medium tracking-[-0.02em] text-neutral-400">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="relative mt-10 overflow-hidden rounded-2xl">
            <div
              aria-hidden
              className="flex aspect-[720/530] w-full items-center justify-center sm:aspect-[1040/510]"
              style={{ background: story.cover.color }}
            >
              <Wordmark name={story.company} className="-mt-16 text-2xl text-white/90 sm:text-4xl" markClassName="size-10 bg-white text-sm text-neutral-900 sm:size-14 sm:text-lg" />
            </div>
            <div className="absolute inset-0">
              <div
                className="absolute inset-0 [mask-image:linear-gradient(transparent_30%,black)]"
                style={{ background: story.cover.color }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/0" />
              <div className="relative hidden h-full flex-col justify-end pb-8 sm:flex">
                <StoryStatsOverlay stats={story.stats} />
              </div>
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)]" />
          </div>
        </div>
      </GridColumn>
    </GridSection>
  );
}
