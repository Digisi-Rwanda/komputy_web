"use client";

import { DotsPattern } from "@/components/marketing/molecules/dots-pattern";
import { FeatureSlides, type FeatureSlide } from "@/components/marketing/molecules/feature-slides";
import { iconFor } from "./shared";

type Item = { icon: string; title: string; body: string };

function slideFor(item: Item): FeatureSlide {
  const Icon = iconFor(item.icon);
  return {
    icon: Icon,
    name: item.title,
    description: item.body,
    graphic: (
      <div className="relative flex size-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
        <DotsPattern className="text-neutral-200" />
        <div className="relative flex w-72 flex-col items-center gap-3 rounded-xl border border-neutral-200 bg-white p-6 text-center shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-lg bg-neutral-900 text-white"><Icon aria-hidden className="size-5" /></span>
          <p className="text-sm font-medium text-neutral-900">{item.title}</p>
          <p className="text-xs text-neutral-500">{item.body}</p>
        </div>
      </div>
    ),
  };
}

/** Autoplaying FeatureSlides over a service's controls. */
export function ServiceSlides({ items }: { items: Item[] }) {
  return <FeatureSlides features={items.map(slideFor)} />;
}
