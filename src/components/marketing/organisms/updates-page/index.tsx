import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { UPDATES, updatesCopy as c } from "@/content/pages/updates";
import { Rss } from "lucide-react";
import { PageHero } from "../service-page/shared";

const fmt = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Changelog list in the dub changelog layout: sticky date column, entry on the right. */
export function UpdatesPage() {
  return (
    <>
      <PageHero title={c.title} description={c.description}>
        <a href={c.rss.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900">
          <Rss aria-hidden className="size-4" />{c.rss.label}
        </a>
      </PageHero>
      {UPDATES.map((u) => (
        <GridSection key={u.id} id={u.id} className="scroll-mt-20 border-b">
          <GridColumn className="grid border-x md:grid-cols-[240px_minmax(0,1fr)]">
            <div className="border-neutral-200 px-6 pt-10 md:border-r md:py-14">
              <div className="md:sticky md:top-24">
                <time dateTime={u.date} className="text-sm text-neutral-500">{fmt(u.date)}</time>
                <p className="mt-1 font-mono text-xs text-neutral-400">{u.version}</p>
              </div>
            </div>
            <article className="px-6 pb-12 pt-4 md:px-10 md:py-14">
              <a href={`#${u.id}`} className="group">
                <h2 className="font-display text-2xl font-medium text-neutral-900 group-hover:underline sm:text-3xl">{u.title}</h2>
              </a>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {u.tags.map((t) => <span key={t} className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs font-medium text-neutral-600">{t}</span>)}
              </div>
              <p className="mt-5 text-base text-neutral-600">{u.summary}</p>
              {(["new", "improved", "fixed"] as const).map((k) =>
                u[k].length ? (
                  <div key={k} className="mt-6">
                    <h3 className="text-sm font-medium text-neutral-900">{c.groups[k]}</h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-600">
                      {u[k].map((x) => <li key={x}>{x}</li>)}
                    </ul>
                  </div>
                ) : null,
              )}
              {u.note && <p className="mt-6 font-mono text-xs text-neutral-400">{u.note}</p>}
            </article>
          </GridColumn>
        </GridSection>
      ))}
    </>
  );
}
