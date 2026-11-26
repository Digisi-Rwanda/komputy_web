"use client";

import { LoadingSpinner } from "@/components/icons/loading-spinner";
import { GridSection } from "@/components/marketing/atoms/grid-section";
import {
  productShowcaseTabs,
  type ProductShowcaseTab,
} from "@/content/landing/product-showcase";
import { cn } from "@/lib/utils";
import { useId, useState, type ReactNode } from "react";
import { EclDemo } from "./demos/ecl-demo";
import { LeaseDemo } from "./demos/lease-demo";
import { ReportingDemo } from "./demos/reporting-demo";
import { AppWindow } from "./parts/app-window";

type TabId = ProductShowcaseTab["id"];

const productIcons: Record<TabId, { className: string; icon: ReactNode }> = {
  reporting: {
    className: "bg-purple-400 text-purple-900",
    icon: (
      <svg className="size-2.5" fill="none" height="32" viewBox="0 0 32 32" width="32" xmlns="http://www.w3.org/2000/svg">
        <circle cx="27" cy="16" fill="currentColor" r="5" />
        <circle cx="5" cy="16" fill="currentColor" r="5" />
        <circle cx="16" cy="27" fill="currentColor" r="5" />
        <circle cx="16" cy="5" fill="currentColor" r="5" />
      </svg>
    ),
  },
  ecl: {
    className: "bg-green-400 text-green-900",
    icon: (
      <svg className="size-2.5" fill="none" height="10" viewBox="0 0 10 10" width="10" xmlns="http://www.w3.org/2000/svg">
        <path d="M2.333 6.333v2M7.667 1.667v6.666" stroke="currentColor" strokeLinecap="round" strokeWidth="3.333" />
      </svg>
    ),
  },
  leases: {
    className: "bg-orange-400 text-orange-900",
    icon: (
      <svg className="size-2.5" fill="none" height="10" viewBox="0 0 11 10" width="11" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.5 5.667v-4M5.5 5.667l-3.333 2M5.5 5.667l3.333 2" stroke="currentColor" strokeLinecap="round" strokeWidth="3.333" />
      </svg>
    ),
  },
};

const descriptionIcons: Record<TabId, ReactNode> = {
  reporting: (
    <svg className="size-4 text-neutral-50" height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <circle cx="5.75" cy="6.25" fill="none" r="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        <circle cx="12" cy="3.75" fill="none" r="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        <path d="M9.609,15.122c.523-.175,.83-.744,.636-1.259-.685-1.818-2.436-3.112-4.494-3.112s-3.809,1.294-4.494,3.112c-.194,.516,.113,1.085,.636,1.259,.962,.321,2.281,.628,3.859,.628s2.897-.307,3.858-.628Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        <path d="M12.749,13.227c1.248-.077,2.304-.336,3.109-.605,.523-.175,.83-.744,.636-1.259-.685-1.818-2.436-3.112-4.494-3.112-.977,0-1.885,.292-2.643,.793" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      </g>
    </svg>
  ),
  ecl: (
    <svg className="size-4 text-neutral-50" height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
        <path d="M2.75 10.75L6.396 7.10401C6.591 6.90901 6.908 6.90901 7.103 7.10401L10.396 10.397C10.591 10.592 10.908 10.592 11.103 10.397L15.249 6.25101" />
        <path d="M2.75 2.75V12.75C2.75 13.855 3.645 14.75 4.75 14.75H15.25" />
      </g>
    </svg>
  ),
  leases: (
    <svg className="size-4 text-neutral-50" height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path d="M12.188,16.484c-1.097,0-2.192-.417-3.026-1.252l-2.175-2.175c-1.671-1.671-1.671-4.39,0-6.061,.356-.356,.753-.637,1.19-.846,.371-.18,.82-.021,1,.354,.179,.374,.021,.821-.354,1-.283,.135-.541,.318-.766,.543-1.096,1.096-1.096,2.863-.01,3.95l2.175,2.175c1.086,1.085,2.853,1.086,3.939,0,1.096-1.096,1.096-2.863,.01-3.949l-.931-.931c-.293-.293-.293-.768,0-1.061s.768-.293,1.061,0l.931,.931c1.671,1.671,1.671,4.389,0,6.06-.842,.842-1.944,1.262-3.044,1.262Z" />
        <path d="M9.501,11.923c-.28,0-.548-.157-.677-.427-.179-.374-.021-.821,.354-1,.283-.135,.541-.318,.766-.543,1.096-1.096,1.096-2.863,.01-3.95l-2.175-2.175c-1.085-1.085-2.853-1.086-3.939,0-1.096,1.096-1.096,2.863-.01,3.949l.931,.931c.293,.293,.293,.768,0,1.061s-.768,.293-1.061,0l-.931-.931c-1.671-1.671-1.671-4.389,0-6.06,1.682-1.681,4.4-1.682,6.07-.01l2.175,2.175c1.671,1.671,1.671,4.39,0,6.061-.356,.356-.753,.637-1.19,.846-.104,.05-.214,.073-.323,.073Z" />
      </g>
    </svg>
  ),
};

/** The curved "notch" hanging from the top border that holds the tabs. */
function CurvedTabBar({ children }: { children: ReactNode }) {
  const curve = (className: string) => (
    <svg className={cn("h-full w-auto shrink-0 translate-y-px overflow-visible", className)} fill="none" viewBox="0 0 85 64" xmlns="http://www.w3.org/2000/svg">
      <rect fill="currentColor" height="1" transform="translate(0, -1)" width="85" x="0" y="0" />
      <path d="M50 45C57.3095 56.6952 71.2084 63.9997 85 64V0H0C13.7915 0 26.6905 7.30481 34 19L50 45Z" fill="currentColor" />
    </svg>
  );
  return (
    <div className="relative top-0 z-0 mx-auto mt-0 flex h-16 max-w-[min(700px,calc(100vw-2rem))] -translate-y-px items-start justify-center text-neutral-100 max-md:h-auto max-md:[&>svg]:w-4 md:text-white">
      {curve("translate-x-px")}
      <div className="border-t-1 relative z-10 h-[calc(100%+1px)] min-w-0 grow border-current bg-current">{children}</div>
      {curve("-translate-x-px -scale-x-100")}
    </div>
  );
}

function renderDemo(id: TabId, active: boolean, onLoadChange: (loaded: boolean) => void) {
  if (id === "ecl") return <EclDemo active={active} onLoadChange={onLoadChange} />;
  if (id === "leases") return <LeaseDemo active={active} onLoadChange={onLoadChange} />;
  return <ReportingDemo active={active} onLoadChange={onLoadChange} />;
}

export function ProductShowcase({ tabs = productShowcaseTabs }: { tabs?: ProductShowcaseTab[] }) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  // Panels mount lazily on first visit, like the site.
  const [visited, setVisited] = useState(() => new Set([0]));
  const [loading, setLoading] = useState(() => new Set<TabId>(["ecl", "leases", "reporting"]));

  return (
    <GridSection className="border-y bg-neutral-100">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto border-x">
        <CurvedTabBar>
          <div className="flex size-full flex-wrap items-center justify-center gap-2.5 max-md:pt-4" role="tablist">
            {tabs.map(({ id: tabId, name }, i) => (
              <button
                key={tabId}
                type="button"
                className={cn(
                  "group flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-200 bg-neutral-100 px-3 py-2 text-neutral-600 transition-colors duration-150 md:border-transparent",
                  selected === i
                    ? "bg-white text-neutral-800 drop-shadow-sm md:border-neutral-200"
                    : "hover:text-neutral-800",
                  "animate-slide-up-fade motion-reduce:animate-fade-in [--offset:10px] [animation-duration:1s] [animation-fill-mode:both]",
                )}
                style={{ animationDelay: `${400 + 50 * i}ms` }}
                role="tab"
                aria-selected={selected === i}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => {
                  setSelected(i);
                  setVisited((s) => new Set(s).add(i));
                }}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded border border-black/5 drop-shadow-md transition-transform group-hover:scale-110",
                    productIcons[tabId].className,
                  )}
                >
                  {productIcons[tabId].icon}
                </span>
                <span className="text-sm font-medium leading-none">{name}</span>
              </button>
            ))}
          </div>
        </CurvedTabBar>
        <div className="mx-auto mt-6 max-w-[940px] px-4 [perspective:1000px]">
          <div className="animate-slide-up-fade motion-reduce:animate-fade-in relative h-[380px] [--offset:20px] [animation-delay:500ms] [animation-duration:400ms] [animation-fill-mode:both] md:h-[580px]">
            {tabs.map(({ id: tabId, name, description, href }, i) => {
              const current = selected === i;
              return (
                <div
                  key={tabId}
                  id={`${id}-panel-${i}`}
                  role="tabpanel"
                  aria-hidden={!current}
                  data-current={current}
                  className="group absolute inset-0 transition-opacity duration-300 [perspective:1000px] data-[current=false]:pointer-events-none data-[current=false]:opacity-0"
                >
                  <AppWindow
                    overlay={
                      current &&
                      loading.has(tabId) && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center">
                          <LoadingSpinner />
                        </div>
                      )
                    }
                  >
                    {visited.has(i) &&
                      renderDemo(tabId, current, (loaded) =>
                        setLoading((s) => {
                          // Demos report on every render; bail out when nothing changed to avoid a render loop.
                          if (s.has(tabId) !== loaded) return s;
                          const next = new Set(s);
                          loaded ? next.delete(tabId) : next.add(tabId);
                          return next;
                        }),
                      )}
                  </AppWindow>
                  <div className="absolute bottom-10 w-full transition-[transform,opacity] duration-300 group-data-[current=false]:scale-90 group-data-[current=false]:opacity-0 md:px-4">
                    <div className="mx-auto flex w-full max-w-[800px] flex-col items-center gap-4 rounded-xl bg-neutral-800 p-4 text-center md:flex-row md:p-5 md:text-left">
                      <div className="hidden size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-600 bg-neutral-700 md:flex">
                        {descriptionIcons[tabId]}
                      </div>
                      <div className="min-w-0 grow">
                        <span className="text-sm font-medium text-white">{name}</span>
                        <p className="text-xs text-neutral-400 max-md:mt-2">{description}</p>
                      </div>
                      <a
                        href={href}
                        className="w-full shrink-0 whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 ring-white/20 transition-[background-color,box-shadow] duration-150 hover:bg-neutral-50 hover:ring md:w-auto"
                      >
                        Learn more
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-1/2 hidden h-3/4 w-[1600px] -translate-x-1/2 bg-[conic-gradient(from_-81deg,#F00,#EAB308_99deg,#5CFF80_162deg,#00FFF9_216deg,#3A8BFD_288deg,#14B8A6)] opacity-[0.08] mix-blend-overlay blur-[200px] md:block" />
      </div>
    </GridSection>
  );
}
