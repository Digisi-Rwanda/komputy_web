"use client";

import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { PricingFaq } from "@/components/marketing/organisms/pricing-faq";
import { helpCopy as c, helpFaq, helpTopics, type HelpTopicId } from "@/content/pages/help";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useState } from "react";
import { iconFor } from "../service-page/shared";

const plain = (s: string) => s.toLowerCase();

/** Search box and topic cards filtering one FAQ accordion. */
export function HelpPage() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<HelpTopicId | null>(null);
  const q = plain(query.trim());
  const items = helpFaq.filter(
    (f) => (!topic || f.topic === topic) && (!q || plain(f.question + " " + f.answer.map((s) => s.text).join("")).includes(q)),
  );

  return (
    <>
      <GridSection className="border-b">
        <GridColumn className="border-x">
          <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(black,transparent)]">
            <GridPattern cellSize={60} className="text-neutral-200" />
          </div>
          <div className="relative px-4 pb-16 pt-20 sm:px-10 sm:pt-28">
            <SlideUp className="mx-auto max-w-2xl text-center">
              <h1 className="text-balance font-display text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15]">{c.title}</h1>
              <p className="mt-5 text-pretty text-base text-neutral-500 sm:text-xl">{c.description}</p>
              <label className="relative mt-8 block">
                <span className="sr-only">{c.searchLabel}</span>
                <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm outline-none focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200/60"
                />
              </label>
            </SlideUp>
            <SlideUp delay={150} className="mt-12 grid grid-cols-1 overflow-hidden rounded-xl border border-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
              {helpTopics.map((x) => {
                const Icon = iconFor(x.icon);
                const on = topic === x.id;
                return (
                  <a
                    key={x.id}
                    href="#faq"
                    aria-pressed={on}
                    onClick={() => setTopic(on ? null : x.id)}
                    className={cn("-mb-px -mr-px border-b border-r border-neutral-200 p-6 text-left transition-colors", on ? "bg-neutral-50" : "bg-white hover:bg-neutral-50")}
                  >
                    <Icon aria-hidden className="size-4 text-neutral-700" />
                    <h2 className="mt-3 text-sm font-medium text-neutral-900">{x.title}</h2>
                    <p className="mt-2 text-sm text-neutral-500">{x.body}</p>
                  </a>
                );
              })}
            </SlideUp>
          </div>
        </GridColumn>
      </GridSection>
      <div id="faq" className="scroll-mt-20">
        <PricingFaq content={{ title: topic ? helpTopics.find((x) => x.id === topic)!.title : c.faqTitle, items }} />
        <GridSection>
          <GridColumn className="border-x px-4 pb-16 sm:px-10">
            <div className="mx-auto max-w-screen-md px-3 text-sm text-neutral-500 lg:px-0">
              {items.length === 0 && <p className="mb-6 text-neutral-700">{c.empty}</p>}
              {topic && (
                <button type="button" onClick={() => setTopic(null)} className="mb-6 block font-medium text-neutral-700 underline underline-offset-4 hover:text-neutral-900">{c.all}</button>
              )}
              <p>
                {c.support.text}{" "}
                <a href={`mailto:${c.support.email}`} className="font-mono text-neutral-900 underline underline-offset-4">{c.support.email}</a>{" "}
                {c.support.after}
              </p>
            </div>
          </GridColumn>
        </GridSection>
      </div>
    </>
  );
}
