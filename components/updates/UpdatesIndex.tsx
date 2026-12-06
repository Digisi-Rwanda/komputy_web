"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, Box, FileText, LayoutGrid, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { Segmented } from "@/components/atoms/Form";
import { Button, ArrowSlide } from "@/components/atoms/Button";
import { NewsletterForm } from "@/components/molecules/NewsletterForm";
import { updates, updateCategories, formatDate, type UpdateCategory } from "@/lib/content/updates";
import { cn } from "@/lib/cn";

type Filter = "all" | UpdateCategory;
const PAGE = 4;
const icons: Record<Filter, LucideIcon> = { all: LayoutGrid, Product: Box, Methodology: FileText, Regulation: ShieldCheck, Company: Users };
const options: { value: Filter; label: string }[] = [{ value: "all", label: "All" }, ...updateCategories.map((c) => ({ value: c, label: c }))];
const count = (f: Filter) => (f === "all" ? updates.length : updates.filter((u) => u.category === f).length);

/** Reads ?category= (must render inside <Suspense>). */

// Category tags rotate through the palette: teal, coral, ochre (navy for company news).
const BAR: Record<string, string> = { Product: "border-l-blue", Methodology: "border-l-coral", Regulation: "border-l-ochre", Company: "border-l-navy" };
const CAT_TONE: Record<string, string> = { Product: "bg-wash text-blue", Methodology: "bg-coral-wash text-coral-ink", Regulation: "bg-ochre-wash text-ochre-ink", Company: "bg-navy/5 text-navy" };
export function UpdatesIndexFromQuery() {
  const q = useSearchParams().get("category")?.toLowerCase();
  const match = updateCategories.find((c) => c.toLowerCase() === q);
  return <UpdatesIndex key={match ?? "all"} initial={match ?? "all"} />;
}

export function UpdatesIndex({ initial = "all" }: { initial?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initial);
  const [shown, setShown] = useState(PAGE);
  const router = useRouter();
  const path = usePathname();
  const select = (f: Filter) => {
    setFilter(f);
    setShown(PAGE);
    router.replace(f === "all" ? path : `${path}?category=${f.toLowerCase()}`, { scroll: false });
  };
  const list = updates.filter((u) => filter === "all" || u.category === filter);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5 border-b border-line px-5 py-6 sm:px-10 lg:px-sheet">
        <p className="font-mono text-tag uppercase">{list.length} updates</p>
        <Segmented name="category" options={options} value={filter} onChange={select} />
      </div>
      <div className="grid lg:grid-cols-12">
        <nav aria-label="Categories" className="hidden border-r border-line lg:col-span-4 lg:block xl:col-span-3">
          <ul className="sticky top-24">
            {options.map((o) => {
              const Icon = icons[o.value];
              const on = filter === o.value;
              return (
                <li key={o.value}>
                  <button
                    type="button"
                    onClick={() => select(o.value)}
                    aria-pressed={on}
                    className={cn("flex w-full items-center gap-4 border-b border-l-2 border-b-line px-6 py-4 text-left transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue", on ? "border-l-blue bg-wash" : "border-l-transparent")}
                  >
                    <span className={cn("inline-flex size-10 items-center justify-center border border-line-blue", o.value === "all" ? "bg-paper text-blue" : CAT_TONE[o.label] ?? "bg-paper text-blue")}>
                      <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="flex-1 text-lead">{o.value === "all" ? "All updates" : o.label}</span>
                    <span className="font-mono text-tag text-muted">{count(o.value)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="px-5 py-10 sm:px-10 lg:col-span-8 lg:px-12 lg:py-12 xl:col-span-9">
          <ul className="flex flex-col gap-5">
            {list.slice(0, shown).map((u) => (
              <li key={u.slug}>
                <article className={cn("group/link relative border border-l-[3px] border-line px-6 py-6 transition-colors hover:bg-wash/60 lg:px-8", BAR[u.category] ?? "border-l-blue")}>
                  <p className="flex flex-wrap items-center gap-3 font-mono text-[0.75rem] uppercase">
                    <time dateTime={u.date} className="text-muted">{formatDate(u.date)}</time>
                    <span className={cn("px-2 py-0.5", CAT_TONE[u.category] ?? "bg-wash text-blue")}>{u.category}</span>
                    {u.version && <span>{u.version}</span>}
                  </p>
                  <h2 className="mt-3 font-display text-h3">
                    <Link href={`/updates/${u.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-blue">{u.title}</Link>
                  </h2>
                  <p className="mt-2 line-clamp-2 max-w-[62ch] text-ink-2">{u.summary}</p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <ul className="flex flex-wrap gap-2">
                      {u.tags.map((t) => <li key={t} className="bg-wash px-2 py-0.5 font-mono text-[0.7rem] uppercase">{t}</li>)}
                    </ul>
                    <span aria-hidden className="inline-flex items-center gap-2 font-mono text-tag uppercase text-blue">Read <ArrowSlide /></span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          {shown < list.length && (
            <div className="mt-8 flex justify-center">
              <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>
                Load more updates <ArrowDown className="size-4" aria-hidden strokeWidth={1.75} />
              </Button>
            </div>
          )}
          <div className="mt-12 grid gap-6 border border-line-blue bg-wash p-6 md:grid-cols-2 md:items-center lg:p-8">
            <div>
              <p className="font-display text-h3">Get updates by email</p>
              <p className="mt-2 text-ink-2">Releases, methodology notes and regulation changes. About once a month.</p>
            </div>
            <NewsletterForm tone="light" className="md:justify-self-end" />
          </div>
        </div>
      </div>
    </>
  );
}
