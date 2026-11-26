"use client";

import type { CodeSample, HighlightedCode } from "@/content/landing/api-feature";
import { cn } from "@/lib/utils";
import { Fragment, useState, type ComponentType } from "react";

/** Static shiki-style markup from pre-highlighted tokens (no runtime highlighter). */
// Light syntax colours (min-light) mapped to their navy-theme equivalents.
const DARK_TOKEN: Record<string, string> = { "#1976D2": "#7DD3FC", "#22863A": "#5EEAD4", "#D32F2F": "#FCA5A5", "#24292EFF": "#DCE7EF", "#24292E": "#DCE7EF" };

export function HighlightedPre({ code }: { code: HighlightedCode }) {
  return (
    <pre className="shiki" style={{ backgroundColor: "#0B2D4D", color: "#DCE7EF" }} tabIndex={0}>
      <code>
        {code.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && "\n"}
            <span className="line">
              {line.map(([color, text], j) => (
                <span key={j} style={{ color: DARK_TOKEN[color.toUpperCase()] ?? color }}>
                  {text}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </code>
    </pre>
  );
}

export type CodeTab = CodeSample & {
  icon: ComponentType<{ className?: string }>;
  /** Extra icon classes (sizes / brightness differ per logo). */
  iconClassName?: string;
};

/** Pill row of language logos + a window showing the selected SDK sample. */
export function CodeTabs({ tabs }: { tabs: CodeTab[] }) {
  const [selected, setSelected] = useState(0);
  const active = tabs[selected]!;
  return (
    <div className="flex size-full flex-col items-center [mask-image:linear-gradient(black_50%,transparent)]">
      <div className="flex gap-1 rounded-full bg-neutral-200 p-1.5 sm:gap-4">
        {tabs.map(({ name, icon: Icon, iconClassName }, i) => {
          const isActive = i === selected;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isActive}
              aria-label={name}
              onClick={() => setSelected(i)}
              className={cn("xs:px-4 h-8 rounded-full px-3 transition-colors", isActive ? "bg-black" : "hover:bg-black/10")}
            >
              <Icon className={cn("size-4 brightness-0 grayscale transition-[filter]", iconClassName, isActive && "invert")} />
            </button>
          );
        })}
      </div>
      <div className="relative mt-2 w-full max-w-xl grow [mask-image:linear-gradient(black_80%,transparent_95%)]">
        {tabs.map((tab, i) => {
          const isActive = i === selected;
          return (
            <div
              key={tab.name}
              aria-hidden={!isActive}
              inert={!isActive}
              className={cn("absolute left-0 top-0 size-full px-4 pt-4 transition-opacity", !isActive && "opacity-0")}
            >
              <div className="flex min-h-full flex-col rounded-2xl rounded-b-none border border-b-0 border-black/20 bg-white text-left ring-4 ring-black/10">
                <div className="grid h-12 shrink-0 grid-cols-2 items-center justify-between border-b border-gray-200 px-2.5 text-sm sm:grid-cols-3">
                  <div className="hidden items-center gap-2 px-2 sm:flex">
                    <div className="h-2 w-2 rounded-full border border-black/70" />
                    <div className="h-2 w-2 rounded-full border border-black/70" />
                    <div className="h-2 w-2 rounded-full border border-black/70" />
                  </div>
                  <div className="whitespace-nowrap px-2 text-left text-sm text-gray-500 sm:text-center">{tab.name}</div>
                  <div className="flex justify-end gap-2">
                    <a
                      className="rounded p-1 text-neutral-500 transition-colors hover:bg-black/10 hover:text-neutral-700"
                      href={tab.href}
                      title="Learn more"
                    >
                      <svg className="size-4" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24">
                        <path d="M7 7h10v10" />
                        <path d="M7 17 17 7" />
                      </svg>
                    </a>
                  </div>
                </div>
                <div className="scrollbar-hide overflow-x-auto p-5 text-sm [overflow-x:hidden] [&_code]:whitespace-pre-wrap [&_code]:[overflow-wrap:anywhere] [&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]">
                  {/* The site renders the selected SDK's sample in every window. */}
                  <div>
                    <HighlightedPre code={active.code} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
