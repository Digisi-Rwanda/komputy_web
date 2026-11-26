"use client";

import {
  GridColumn,
  GridSection,
} from "@/components/marketing/atoms/grid-section";
import { Wordmark } from "@/components/marketing/molecules/institution-mark";
import { customersListContent } from "@/content/pages/customers";
import { cn } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const lineProps = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: "1.5",
} as const;
const pillShadow =
  "shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.06),0px_2px_4px_0px_rgba(0,0,0,0.04)]";

function BookIcon() {
  return (
    <svg
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      className="size-3 shrink-0"
    >
      <g fill="currentColor">
        <path
          d="m9,15.051c.17,0,.339-.045.494-.134.643-.371,1.732-.847,3.141-.845.899.001,1.667.197,2.27.435.648.255,1.344-.24,1.344-.937V4.487c0-.354-.181-.68-.486-.86-.637-.376-1.726-.863-3.14-.863-1.89,0-3.198.872-3.624,1.182"
          {...lineProps}
        />
        <path
          d="m13.9962,6.9204c-.4133-.0954-.8729-.1564-1.3732-.1564s-.9599.0611-1.3731.1567"
          {...lineProps}
        />
        <path
          d="m13.9962,10.4204c-.4133-.0954-.8729-.1564-1.3732-.1564s-.9599.0611-1.3731.1567"
          {...lineProps}
        />
        <path
          d="m9,15.051c-.17,0-.339-.045-.494-.134-.643-.371-1.732-.847-3.141-.845-.899.001-1.667.197-2.27.435-.648.255-1.344-.237-1.344-.933V4.484c0-.354.181-.676.486-.856.637-.376,1.726-.863,3.14-.863,1.89,0,3.198.872,3.624,1.182h0v11.104h-.001Z"
          {...lineProps}
        />
      </g>
    </svg>
  );
}

function BankIcon() {
  return (
    <svg
      height="18"
      width="18"
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      className="size-5"
    >
      <g fill="currentColor">
        <line x1="2.75" x2="15.25" y1="15.25" y2="15.25" {...lineProps} />
        <line x1="7.25" x2="7.25" y1="15.25" y2="9.75" {...lineProps} />
        <line x1="3.75" x2="3.75" y1="15.25" y2="9.75" {...lineProps} />
        <line x1="10.75" x2="10.75" y1="15.25" y2="9.75" {...lineProps} />
        <line x1="14.25" x2="14.25" y1="15.25" y2="9.75" {...lineProps} />
        <path
          d="M9,7.25h5.25c.552,0,1-.448,1-1v-.414c0-.362-.196-.696-.511-.873l-5.25-2.94c-.304-.17-.674-.17-.977,0L3.261,4.964c-.316,.177-.511,.511-.511,.873v.414c0,.552,.448,1,1,1h5.25Z"
          {...lineProps}
        />
        <circle cx="9" cy="4.75" fill="currentColor" r="1" stroke="none" />
      </g>
    </svg>
  );
}

/** Filterable customer grid with category pills. `null` category = Featured. */
export function CustomersPageList({
  content = customersListContent,
}: {
  content?: typeof customersListContent;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [fades, setFades] = useState({ left: false, right: false });
  const updateFades = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    setFades({
      left: el.scrollLeft > 0,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    });
  }, []);
  useEffect(() => {
    updateFades();
    window.addEventListener("resize", updateFades);
    return () => window.removeEventListener("resize", updateFades);
  }, [updateFades]);
  const tabs: (string | null)[] = [null, ...content.categories];
  const customers = content.customers.filter((c) =>
    category ? c.categories.includes(category) : c.featured,
  );

  return (
    <GridSection className="border-y" id={content.id}>
      <GridColumn className="grid grid-cols-1 gap-6 border-x px-5 pb-6 pt-20">
        <h2 className="max-w-sm font-display text-3xl font-medium text-neutral-900 sm:max-w-md">
          {content.title}
        </h2>
        <div>
          <div className="relative -m-1.5">
            <div
              ref={tabsRef}
              onScroll={updateFades}
              role="tablist"
              className="flex w-fit max-w-full items-center gap-1 overflow-x-auto p-1.5 scrollbar-hide"
            >
              {tabs.map((t) => {
                const on = t === category;
                return (
                  <button
                    key={String(t)}
                    role="tab"
                    aria-selected={on}
                    data-selected={on}
                    onClick={() => setCategory(t)}
                    className="relative h-8 min-w-12 shrink-0 whitespace-nowrap rounded-full px-3 text-xs font-medium text-neutral-600 transition-colors duration-150 hover:text-neutral-900 data-[selected=true]:text-neutral-800 data-[selected=false]:hover:bg-neutral-100"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-0 rounded-full bg-white transition-opacity duration-150 ease-out",
                        pillShadow,
                        on ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <span className="relative">
                      {t ?? content.featuredLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent transition-opacity duration-150",
                fades.left ? "opacity-100" : "opacity-0",
              )}
            />
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent transition-opacity duration-150",
                fades.right ? "opacity-100" : "opacity-0",
              )}
            />
          </div>
          <div
            key={String(category)}
            className="mt-10 grid animate-slide-up-fade grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3"
          >
            {customers.map((c) => {
              const tile = (
                <div className="relative flex h-[140px] flex-col items-center justify-center p-8">
                  <div className="flex h-8 items-center text-neutral-800">
                    <Wordmark name={c.name} />
                  </div>
                  {c.href && (
                    <div className="absolute right-2 top-2 flex h-6 max-w-[calc(100%-1rem)] items-center rounded-lg bg-neutral-900/5 px-1.5 text-xs font-medium text-neutral-900">
                      <BookIcon />
                      <span className="ml-1 whitespace-nowrap">
                        {content.readStoryLabel}
                      </span>
                    </div>
                  )}
                </div>
              );
              return c.href ? (
                <a
                  key={c.name}
                  className="group relative block h-full rounded-xl bg-neutral-50 transition-colors duration-150 hover:bg-neutral-100"
                  href={c.href}
                >
                  {tile}
                </a>
              ) : (
                <div key={c.name} className="relative block h-full rounded-xl bg-neutral-50">
                  {tile}
                </div>
              );
            })}
            <div className="flex h-[140px] flex-col items-center justify-center gap-2 rounded-xl bg-neutral-50">
              <div className="flex flex-col items-center gap-2 text-neutral-900">
                <BankIcon />
                <span className="text-sm font-semibold">
                  {content.addCompany.title}
                </span>
              </div>
              <a
                href={content.addCompany.cta.href}
                className={cn(
                  "flex h-7 items-center justify-center rounded-[10px] bg-white px-2.5 text-sm font-medium text-neutral-900 transition-colors duration-100 hover:bg-neutral-50",
                  pillShadow,
                )}
              >
                {content.addCompany.cta.label}
              </a>
            </div>
          </div>
        </div>
      </GridColumn>
    </GridSection>
  );
}
