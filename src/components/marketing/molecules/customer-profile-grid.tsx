"use client";

import type { CustomerCard } from "@/content/landing/analytics-feature";
import { cn } from "@/lib/utils";
import { useInView } from "motion/react";
import { useRef, type ReactNode } from "react";

const s = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" } as const;

function MoneyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <circle {...s} cx="9" cy="9" r="2" />
        <path {...s} d="M1.75,13.75V4.25c2.396,1.074,4.568,1.221,7.25,0s4.854-1.25,7.25,0V13.75c-2.396-1.25-4.568-1.221-7.25,0s-4.854,1.074-7.25,0Z" />
      </g>
    </svg>
  );
}

function UserCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path d="M7.00022 5.63911C8.18166 5.63911 9.13911 4.68166 9.13911 3.50022C9.13911 2.31877 8.18166 1.36133 7.00022 1.36133C5.81877 1.36133 4.86133 2.31877 4.86133 3.50022C4.86133 4.68166 5.81877 5.63911 7.00022 5.63911Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.167" />
        <path d="M7.32045 7.59994C7.21452 7.59294 7.10904 7.58398 7.00124 7.58398C5.01713 7.58398 3.31536 8.77399 2.56092 10.4773C2.27703 11.119 2.62858 11.857 3.29747 12.068C4.10542 12.3224 5.1457 12.5452 6.34869 12.6101" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.167" />
        <path d="M10.8894 7.77734C9.17358 7.77734 7.77832 9.17299 7.77832 10.8885C7.77832 12.6039 9.17358 13.9996 10.8894 13.9996C12.6053 13.9996 14.0005 12.6039 14.0005 10.8885C14.0005 9.17299 12.6053 7.77734 10.8894 7.77734ZM12.6842 10.3067L10.9342 12.2511C10.8271 12.37 10.676 12.4395 10.5157 12.4437C10.5104 12.4441 10.5058 12.4441 10.5005 12.4441C10.3464 12.4441 10.1975 12.383 10.0881 12.2732L9.11586 11.301C8.88798 11.0731 8.88798 10.704 9.11586 10.4762C9.34375 10.2483 9.71289 10.2483 9.9407 10.4762L10.4785 11.0135L11.8168 9.52594C12.0332 9.28748 12.4009 9.26772 12.6409 9.48262C12.8802 9.6983 12.8999 10.067 12.6842 10.3067Z" fill="currentColor" />
      </g>
    </svg>
  );
}

function CursorRaysIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path {...s} d="M8.095,7.778l7.314,2.51c.222,.076,.226,.388,.007,.47l-3.279,1.233c-.067,.025-.121,.079-.146,.146l-1.233,3.279c-.083,.219-.394,.215-.47-.007l-2.51-7.314c-.068-.197,.121-.385,.318-.318Z" />
        <line {...s} x1="12.031" x2="16.243" y1="12.031" y2="16.243" />
        <line {...s} x1="7.75" x2="7.75" y1="1.75" y2="3.75" />
        <line {...s} x1="11.993" x2="10.578" y1="3.507" y2="4.922" />
        <line {...s} x1="3.507" x2="4.922" y1="11.993" y2="10.578" />
        <line {...s} x1="1.75" x2="3.75" y1="7.75" y2="7.75" />
        <line {...s} x1="3.507" x2="4.922" y1="3.507" y2="4.922" />
      </g>
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <ellipse {...s} cx="9" cy="9" rx="7.25" ry="3" />
        <ellipse {...s} cx="9" cy="9" rx="3" ry="7.25" />
        <circle {...s} cx="9" cy="9" r="7.25" />
      </g>
    </svg>
  );
}

function DesktopIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path d="M12.476,15.535c-.887-.279-1.803-.445-2.726-.504v-1.781c0-.414-.336-.75-.75-.75s-.75,.336-.75,.75v1.781c-.923,.06-1.839,.225-2.726,.504-.395,.125-.614,.545-.489,.941,.124,.394,.541,.612,.94,.49,1.958-.617,4.087-.618,6.049,0,.075,.023,.151,.035,.226,.035,.319,0,.614-.205,.716-.525,.124-.395-.096-.816-.49-.94Z" fill="#0B2D4D" />
        <path d="M14.25,14H3.75c-1.517,0-2.75-1.233-2.75-2.75V4.75c0-1.517,1.233-2.75,2.75-2.75H14.25c1.517,0,2.75,1.233,2.75,2.75v6.5c0,1.517-1.233,2.75-2.75,2.75ZM3.75,3.5c-.689,0-1.25,.561-1.25,1.25v6.5c0,.689,.561,1.25,1.25,1.25H14.25c.689,0,1.25-.561,1.25-1.25V4.75c0-.689-.561-1.25-1.25-1.25H3.75Z" fill="#0B2D4D" />
      </g>
    </svg>
  );
}

function SafariIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="66" viewBox="0 0 66 66" width="66">
      <path d="M383.29373 211.97671a31.325188 31.325188 0 0 1-31.32519 31.32519 31.325188 31.325188 0 0 1-31.32518-31.32519 31.325188 31.325188 0 0 1 31.32518-31.32519 31.325188 31.325188 0 0 1 31.32519 31.32519z" fill="#C9DAE6" paintOrder="markers stroke fill" stroke="#C9DAE6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.5" transform="translate(-318.88562 -180.59501)" />
      <path d="M380.83911 211.97671a28.870571 28.870571 0 0 1-28.87057 28.87057 28.870571 28.870571 0 0 1-28.87057-28.87057 28.870571 28.870571 0 0 1 28.87057-28.87057 28.870571 28.870571 0 0 1 28.87057 28.87057z" fill="#4A9DED" paintOrder="markers stroke fill" transform="translate(-318.88562 -180.59501)" />
      <path d="m36.3834003 34.83806178-6.60095092-6.91272438 23.41607429-15.75199774z" fill="#ff5150" paintOrder="markers stroke fill" />
      <path d="m36.38339038 34.83805895-6.60095092-6.91272438-16.81512624 22.66471911z" fill="#f1f1f1" paintOrder="markers stroke fill" />
      <path d="m12.96732 50.59006 23.41607-15.75201 16.81513-22.66472z" opacity=".243" />
    </svg>
  );
}

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("flex flex-col rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-900", className)}>{children}</div>;
}

function TitledCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <span className="font-semibold">{title}</span>
      <div className="mt-2">{children}</div>
    </Card>
  );
}

function UrlChip({ url }: { url: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg bg-neutral-200 px-1.5 py-1 font-mono text-xs text-neutral-700">
      {["yoursite.com", "direct"].includes(url) ? (
        <GlobeIcon className="size-3.5 shrink-0" />
      ) : (
        <img
          alt={url}
          src={`https://www.google.com/s2/favicons?sz=64&domain_url=${url}`}
          width={20}
          height={20}
          draggable={false}
          className="size-3.5 shrink-0 rounded-full sm:size-3.5"
        />
      )}
      <span className="min-w-0 truncate">{url}</span>
    </div>
  );
}

function renderCard(card: CustomerCard) {
  switch (card.type) {
    case "event": {
      const Icon = card.icon === "signup" ? UserCheckIcon : MoneyIcon;
      return (
        <Card>
          <Icon className="size-5 text-neutral-600" />
          <div className="mt-2 font-medium text-neutral-800">{card.title}</div>
          <span className="mt-1 text-neutral-500">{card.date}</span>
        </Card>
      );
    }
    case "detail":
      return <TitledCard title={card.title}>{card.body}</TitledCard>;
    case "utm":
      return (
        <TitledCard title={card.title}>
          <div className="grid grid-cols-[max-content,minmax(0,1fr)] items-center gap-x-6 gap-y-2">
            {card.rows.flatMap(([k, v]) => [
              <span key={`${k}-k`}>{k}</span>,
              <span key={`${k}-v`} className="text-neutral-500">
                {v}
              </span>,
            ])}
          </div>
        </TitledCard>
      );
    case "device":
      return (
        <TitledCard title={card.title}>
          <div className="grid grid-cols-[max-content,minmax(0,1fr)] items-center gap-x-1.5 gap-y-2">
            {/* alt text mirrors dub.co */}
            <img src={card.flag} alt={card.os} width={14} height={14} className="size-3.5 rounded-full" />
            <span>{card.location}</span>
            <img src={card.osIcon} alt={card.os} width={20} height={20} className="size-4" />
            <span>{card.os}</span>
            <DesktopIcon className="size-4 text-neutral-600" />
            <span>{card.device}</span>
            <SafariIcon className="size-4" />
            <span>{card.browser}</span>
          </div>
        </TitledCard>
      );
    case "referral":
      return (
        <Card>
          <CursorRaysIcon className="size-5 text-neutral-600" />
          <div className="mt-2 space-y-1 font-medium text-neutral-800">
            <div className="flex items-center gap-2">
              Found <UrlChip url={card.url} />
            </div>
            <div className="flex items-center gap-2">
              via{" "}
              <div className="cursor-default">
                <UrlChip url={card.referer} />
              </div>
            </div>
          </div>
          <span className="mt-2 text-neutral-500">{card.date}</span>
        </Card>
      );
    case "profile":
      return (
        <Card className="bg-white p-2 shadow-lg">
          <div className="relative h-[260px] overflow-hidden rounded-2xl border border-black/10">
            <img src={card.image} alt={card.imageAlt} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent,white,transparent,#fff8,transparent)] opacity-60" />
          </div>
          <div className="mt-1 flex flex-col items-center py-2 text-center">
            <span className="text-base font-semibold text-neutral-800">{card.name}</span>
            <span className="font-medium text-neutral-400">{card.email}</span>
          </div>
        </Card>
      );
  }
}

/**
 * Fanned columns of customer-journey cards around a profile card. Outer columns sit 32px lower per step
 * and slide up 100ms later per step once in view; a blurred conic gradient tints the edges.
 */
export function CustomerProfileGrid({
  columns,
  isInView = true,
  masked = true,
  className,
}: {
  columns: CustomerCard[][];
  isInView?: boolean;
  masked?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.25, once: true });
  const animate = isInView && seen;
  const half = Math.floor(columns.length / 2);

  return (
    <div
      ref={ref}
      className={cn(
        "relative h-[520px] w-full overflow-clip bg-white [mask-composite:intersect]",
        masked && [
          "[mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent),linear-gradient(black_75%,transparent)]",
          "xs:[mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent),linear-gradient(black_65%,transparent)]",
        ],
        className,
      )}
    >
      <div
        className="absolute left-1/2 top-0 grid -translate-x-1/2 gap-4"
        style={{ gridTemplateColumns: `repeat(${half}, 256px) min(256px, calc(100vw - 96px)) repeat(${half}, 256px)` }}
      >
        {columns.map((cards, i) => {
          const d = Math.abs(i - half);
          return (
            <div
              key={i}
              aria-hidden={d > 1}
              className={cn("relative flex flex-col gap-4 [--offset:20px] [animation-fill-mode:both]", animate && "animate-slide-up-fade")}
              style={{ paddingTop: 32 * d, animationDelay: `${100 * d}ms` }}
            >
              {cards.map((card, j) => (
                <div key={j}>{renderCard(card)}</div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-0 hidden bg-[conic-gradient(from_-80deg,#f00,#EAB308_99deg,#5CFF80_162deg,#00FFF9_216deg,#3A8BFD_288deg,#14B8A6)] opacity-80 mix-blend-overlay blur-[50px] [mask-image:radial-gradient(at_50%_30%,transparent_30%,black)] sm:block" />
    </div>
  );
}
