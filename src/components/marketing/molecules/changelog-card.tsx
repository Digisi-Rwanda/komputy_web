import type { ChangelogEntry } from "@/content/landing/changelog";
import { cn } from "@/lib/utils";
import { useId } from "react";

/** One timeline row; `position` trims the vertical line at the first/last item. */
export function ChangelogCard({
  entry,
  position = "middle",
}: {
  entry: ChangelogEntry;
  position?: "first" | "middle" | "last";
}) {
  const id = `grid-${useId()}`;
  return (
    <a
      className="group relative block h-full items-center overflow-hidden px-2 transition-colors hover:bg-neutral-100"
      href={entry.href}
    >
      <svg
        className="pointer-events-none absolute inset-0 text-neutral-300 opacity-0 transition-opacity [mask-image:linear-gradient(90deg,transparent,black)] group-hover:opacity-90"
        height="100%"
        width="100%"
      >
        <defs>
          <pattern height="60" id={id} patternUnits="userSpaceOnUse" width="60" x="-1" y="12">
            <path d="M 60 0 L 0 0 0 60" fill="transparent" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect fill={`url(#${id})`} height="100%" width="100%" />
      </svg>
      <div className="relative grid grid-cols-[min-content_minmax(0,1fr)]">
        <div className="relative px-4 py-8 md:px-8 md:py-12">
          <div
            className={cn(
              "absolute left-1/2 -translate-x-px border-l border-neutral-200 pr-8",
              position === "first" ? "top-1/2 h-1/2" : position === "last" ? "top-0 h-1/2" : "top-0 h-full",
            )}
          />
          <div className="relative size-12 rounded-full border border-neutral-300 bg-white">
            <svg
              className="absolute inset-0 m-auto size-4 text-neutral-600 transition-[transform,opacity] group-hover:-translate-y-1 group-hover:opacity-0"
              fill="none"
              height="18"
              viewBox="0 0 18 18"
              width="18"
            >
              <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                <path d="M5.75 3.25V1.25" />
                <path d="M12.25 3.25V1.25" />
                <path d="M13.75 3.25H4.25C3.14543 3.25 2.25 4.14543 2.25 5.25V13.75C2.25 14.8546 3.14543 15.75 4.25 15.75H13.75C14.8546 15.75 15.75 14.8546 15.75 13.75V5.25C15.75 4.14543 14.8546 3.25 13.75 3.25Z" />
                <path d="M2.25 6.75H15.75" />
              </g>
            </svg>
            <svg
              className="absolute inset-0 m-auto size-5 translate-y-1 text-neutral-600 opacity-0 transition-[transform,opacity] group-hover:translate-y-0 group-hover:opacity-100"
              fill="none"
              height="24"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="24"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </div>
        </div>
        <div className="flex flex-col justify-center gap-1.5">
          <span className="text-base font-medium text-neutral-900">{entry.title}</span>
          <time className="text-sm text-neutral-500" dateTime={entry.date}>
            {entry.dateLabel}
          </time>
        </div>
      </div>
    </a>
  );
}
