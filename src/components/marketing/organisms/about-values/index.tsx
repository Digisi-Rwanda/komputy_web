import { GridSection } from "@/components/marketing/atoms/grid-section";
import { PlayInView } from "@/components/marketing/molecules/play-in-view";
import { aboutValuesContent } from "@/content/pages/about";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

// Per-card borders/offset for the staggered 2-column layout.
const CARD_CLASSES = [
  "sm:border-r",
  "sm:-ml-px sm:translate-y-[72px] sm:border-l",
  "sm:border-r sm:border-b",
];

export function AboutValues({
  content = aboutValuesContent,
}: {
  content?: typeof aboutValuesContent;
}) {
  return (
    <GridSection className="border-y border-neutral-150" id="values">
      <div className="relative z-0 mx-auto max-w-grid-width border-x border-neutral-150">
        <div className="relative flex flex-col items-center gap-4 px-5 pb-12 pt-[var(--values-pt)] text-center [--values-pt:5rem] sm:px-10 sm:[--values-pt:4rem]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[calc(var(--values-pt)_+_49px)] h-[312px] w-[564px] max-w-full -translate-x-1/2 overflow-hidden opacity-50 saturate-[1.25] [mask-image:radial-gradient(closest-side,black_0%,transparent)]"
          >
            <div className="absolute inset-0 flex w-[200vw]">
              {[0, 1].map((i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  alt=""
                  width={887}
                  height={267}
                  className={cn(
                    "relative block h-full w-auto animate-infinite-scroll [--scroll:-100%] [animation-duration:60s]",
                    i === 1 && "-ml-px",
                  )}
                  src={content.cloudsImage}
                />
              ))}
            </div>
          </div>
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="relative size-6 text-neutral-200"
          >
            <g transform="translate(4 1.333)">
              <path d="M12.984 7.66667L16.4267 3.65067C16.6813 3.35333 16.7387 2.936 16.576 2.58133C16.4133 2.22667 16.0587 1.99867 15.668 1.99867H1.33333V13.3333H15.6667C16.0573 13.3333 16.412 13.1067 16.5747 12.7507C16.7387 12.396 16.68 11.9787 16.4253 11.6813L12.9827 7.66533L12.984 7.66667Z" />
              <path d="M1 21.3333C0.448 21.3333 0 20.8853 0 20.3333V1C0 0.448 0.448 0 1 0C1.552 0 2 0.448 2 1V20.3333C2 20.8853 1.552 21.3333 1 21.3333Z" />
            </g>
          </svg>
          <div className="relative flex flex-col items-center gap-2">
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-neutral-900">
              {content.title}
            </h2>
            <p className="text-lg leading-7 tracking-[-0.02em] text-neutral-600">
              {content.description[0]}
              <br />
              {content.description[1]}
            </p>
          </div>
        </div>
        <div className="relative grid grid-cols-1 sm:grid-cols-2 sm:pb-[72px]">
          {content.values.map((value, i) => (
            <div
              key={value.title}
              className={cn(
                "relative border-t border-neutral-150 bg-white/45 p-8 backdrop-blur-md lg:p-12",
                CARD_CLASSES[i % 2 ? 1 : i === 0 ? 0 : 2],
              )}
            >
              <PlayInView
                className="animate-slide-up-fade [--offset:30px] [animation-delay:var(--delay,0)] [animation-duration:1s] [animation-fill-mode:both] [animation-play-state:paused] motion-reduce:animate-fade-in"
                style={{ "--delay": `${i * 100}ms` } as CSSProperties}
              >
                <span className="block py-[7px] text-base font-medium leading-6 tracking-[-0.02em] text-neutral-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-8 text-2xl font-medium leading-8 tracking-[-0.02em] text-neutral-900">
                  {value.title}
                </h3>
                <p className="mt-6 text-pretty text-base leading-6 tracking-[-0.02em] text-neutral-900/60">
                  {value.description}
                </p>
              </PlayInView>
            </div>
          ))}
        </div>
      </div>
    </GridSection>
  );
}
