import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { StoryFeaturedPeople } from "@/components/marketing/molecules/customer-story-featured-people";
import { StoryQuoteCard } from "@/components/marketing/molecules/customer-story-quote";
import { StoryQuoteCarousel } from "@/components/marketing/molecules/customer-story-quote-carousel";
import { TweetExpand } from "@/components/marketing/molecules/customer-story-tweet-expand";
import { CustomerStorySidebar } from "@/components/marketing/organisms/customer-story-sidebar";
import type { CustomerStory, StoryBlock } from "@/content/pages/customer-stories";
import type { ReactNode } from "react";

function LinkIcon() {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-1.5 opacity-0 transition-all hover:border-neutral-300 hover:shadow group-hover:opacity-100">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link2 size-4 text-neutral-600" aria-label="Link to section">
        <path d="M9 17H7A5 5 0 0 1 7 7h2" />
        <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
        <line x1="8" x2="16" y1="12" y2="12" />
      </svg>
    </div>
  );
}

function Block({ b }: { b: StoryBlock }): ReactNode {
  switch (b.type) {
    case "html":
      // `contents` keeps the trusted markup as direct children of the prose article; the article
      // re-applies the prose sibling rules (first-child, h2 + *) the wrapper would otherwise break.
      return <div className="contents" dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "heading": {
      const H = b.level === 2 ? "h2" : "h3";
      return (
        <H id={b.id}>
          <a href={`#${b.id}`} className="group flex items-start gap-x-2 !font-medium !text-neutral-800">
            <span className="contents" dangerouslySetInnerHTML={{ __html: b.html }} />
            <LinkIcon />
          </a>
        </H>
      );
    }
    case "quote":
      return b.quotes.length > 1 ? <StoryQuoteCarousel quotes={b.quotes} /> : <StoryQuoteCard quote={b.quotes[0]} />;
  }
}

/** Case-study body: "insights from" people row, prose article built from blocks, sticky sidebar. */
export function CustomerStoryBody({ story }: { story: CustomerStory }) {
  return (
    <GridSection className="border-y">
      <GridColumn className="flex flex-col-reverse gap-8 border-x px-4 py-5 sm:px-5 lg:flex-row lg:items-start lg:gap-14">
        <div className="min-w-0 flex-1 lg:max-w-[640px] lg:pl-5">
          <div className="flex flex-col gap-4 border-b border-neutral-200 pb-6 pt-4 sm:flex-row sm:items-center sm:gap-3">
            <p className="text-xs text-neutral-600">{story.insightsLabel}</p>
            <StoryFeaturedPeople people={story.people} />
          </div>
          <TweetExpand as="article" className="prose prose-neutral-900 max-w-none py-6 transition-all prose-headings:relative prose-headings:scroll-mt-20 prose-headings:font-display prose-a:font-medium prose-a:text-neutral-600 prose-a:underline-offset-4 hover:prose-a:text-neutral-900 [&>.contents:first-child>:first-child]:mt-0 [&>.contents:last-child>:last-child]:mb-0 [&>:is(h2,h3)+.contents>:first-child]:mt-0 [&_:is(h2,h3)>a]:no-underline [&_figure]:my-8">
            {story.blocks.map((b, i) => (
              <Block key={i} b={b} />
            ))}
          </TweetExpand>
        </div>
        <CustomerStorySidebar story={story} />
      </GridColumn>
    </GridSection>
  );
}
