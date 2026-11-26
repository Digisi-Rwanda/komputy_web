import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SectionHeading } from "@/components/marketing/atoms/section-heading";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, BarChart3, BookOpen, Building2, Calendar, CheckCircle2, Circle, ClipboardList, Clock, Download,
  FileSpreadsheet, FileText, Gauge, KeyRound, Layers, LayoutGrid, Lock, RefreshCw, ShieldCheck, TrendingDown, Umbrella,
  Users, type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

// Maps the IconName strings used in src/data/* to lucide glyphs.
const ICONS: Record<string, LucideIcon> = {
  leases: Building2, users: Users, ecl: TrendingDown, sheet: FileSpreadsheet, "check-circle": CheckCircle2,
  alert: AlertTriangle, download: Download, key: KeyRound, audit: ClipboardList, calendar: Calendar, journal: BookOpen,
  file: FileText, workspaces: LayoutGrid, clock: Clock, lock: Lock, layers: Layers, gauge: Gauge, refresh: RefreshCw,
  security: ShieldCheck, "credit-score": BarChart3, ifrs17: Umbrella,
};
export const iconFor = (name: string): LucideIcon => ICONS[name] ?? Circle;

/** Centered page hero on the grid, matching the dub page heroes (badge, display title, description, actions). */
export function PageHero({
  badge,
  title,
  description,
  children,
}: {
  badge?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <GridSection className="border-b">
      <GridColumn className="border-x">
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(black,transparent)]">
          <GridPattern cellSize={60} className="text-neutral-200" />
        </div>
        <div className="relative flex flex-col items-center px-4 pb-16 pt-20 text-center sm:pb-20 sm:pt-28">
          {badge && (
            <SlideUp>
              <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700">{badge}</span>
            </SlideUp>
          )}
          <SlideUp delay={100}>
            <h1 className="font-display mt-5 max-w-2xl text-balance text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15]">{title}</h1>
          </SlideUp>
          {description && (
            <SlideUp delay={200}>
              <p className="mt-5 max-w-xl text-pretty text-base text-neutral-500 sm:text-xl">{description}</p>
            </SlideUp>
          )}
          {children && <SlideUp delay={300} className="mt-10 flex flex-wrap items-center justify-center gap-3">{children}</SlideUp>}
        </div>
      </GridColumn>
    </GridSection>
  );
}

/** One bordered grid band with a SectionHeading. */
export function PageSection({
  id,
  title,
  description,
  align,
  className,
  children,
}: {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
  children: ReactNode;
}) {
  return (
    <GridSection id={id} className="scroll-mt-20 border-b">
      <GridColumn className={cn("border-x px-4 py-14 sm:px-10 sm:py-20", className)}>
        {title && <SectionHeading title={title} description={description} align={align} className="mb-10" />}
        {children}
      </GridColumn>
    </GridSection>
  );
}

/** Icon / title / body cards in a grid with shared borders, the dub feature grid look. */
export function IconGrid({ items, cols = 3 }: { items: { icon: string; title: string; body: string }[]; cols?: 2 | 3 }) {
  return (
    <div className={cn("grid grid-cols-1 overflow-hidden rounded-xl border border-neutral-200 sm:grid-cols-2", cols === 3 && "lg:grid-cols-3")}>
      {items.map(({ icon, title, body }) => {
        const Icon = iconFor(icon);
        return (
          <div key={title} className="-mb-px -mr-px border-b border-r border-neutral-200 bg-white p-6">
            <Icon aria-hidden className="size-4 text-neutral-700" />
            <h3 className="mt-3 text-sm font-medium text-neutral-900">{title}</h3>
            <p className="mt-2 text-sm text-neutral-500">{body}</p>
          </div>
        );
      })}
    </div>
  );
}

/** Numbered steps across the grid (workflow, support access flow). */
export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className={cn("grid grid-cols-1 overflow-hidden rounded-xl border border-neutral-200 sm:grid-cols-2", steps.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
      {steps.map((s, i) => (
        <li key={s.title} className="-mb-px -mr-px border-b border-r border-neutral-200 bg-white p-6">
          <span className="flex size-7 items-center justify-center rounded-full border border-neutral-300 font-mono text-xs text-neutral-600">{i + 1}</span>
          <h3 className="mt-4 text-sm font-medium text-neutral-900">{s.title}</h3>
          <p className="mt-2 text-sm text-neutral-500">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Plain bordered table in the marketing palette. */
export function DataTable({ head, rows, caption }: { head: string[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full min-w-[480px] text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
            {head.map((h) => <th key={h} scope="col" className="px-4 py-2.5 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-neutral-100 last:border-0">
              {r.map((c, j) => <td key={j} className={cn("px-4 py-3", j ? "text-neutral-500" : "font-medium text-neutral-800")}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Dark closing CTA (CtaDark without the review badges). */
export function PageCta({ title, description }: { title: string; description: string }) {
  return (
    <CtaDark
      content={{
        title,
        description,
        primaryCta: { label: "Start free trial", href: "/sign-up" },
        secondaryCta: { label: "Book a demo", href: "/contact?topic=demo" },
      }}
    />
  );
}
