import { Monogram } from "@/components/marketing/molecules/institution-mark";
import type { StoryQuote } from "@/content/pages/customer-stories";

export const storyQuoteCardClassName =
  "mt-4 flex flex-col gap-6 rounded-xl border border-neutral-300 bg-white py-8 pl-8 pr-6 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.08),0px_2px_8px_0px_rgba(0,0,0,0.06)]";

/** Serif pull-quote + institution/person monograms. `html` is trusted content markup. */
export function StoryQuoteBody({ quote: q }: { quote: StoryQuote }) {
  return (
    <>
      <div
        className="font-rowan text-2xl font-light leading-[1.45] tracking-tight text-neutral-800 [text-indent:-0.45em] before:content-['“'] after:content-['”'] [&_a]:text-neutral-800 [&_a]:decoration-1 [&_p]:my-0 [&_p]:inline"
        dangerouslySetInnerHTML={{ __html: q.html }}
      />
      <div className="not-prose flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className="relative size-6 shrink-0 overflow-hidden rounded-md">
            <Monogram name={q.company} />
            <div className="pointer-events-none absolute inset-0 rounded-md shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]" />
          </div>
          <div className="relative size-6 shrink-0 rounded-full">
            <Monogram name={q.name} className="rounded-full bg-neutral-100 text-neutral-700" />
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]" />
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs tracking-[-0.02em]">
          <p className="font-semibold text-neutral-600">{q.name}</p>
          <p className="font-medium text-neutral-500">
            {q.role}, {q.company}
          </p>
        </div>
      </div>
    </>
  );
}

export function StoryQuoteCard({ quote }: { quote: StoryQuote }) {
  return (
    <div className={storyQuoteCardClassName}>
      <StoryQuoteBody quote={quote} />
    </div>
  );
}
