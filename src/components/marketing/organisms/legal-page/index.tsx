import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { LEGAL, legalCopy as c, type LegalDoc } from "@/content/pages/legal";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import { DataTable, PageHero } from "../service-page/shared";

/** Narrow legal prose with a sticky table of contents and links to the other documents. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHero badge={c.badge} title={doc.title} description={`Last updated ${doc.updated}, version ${doc.version}`}>
        <nav aria-label={c.otherDocs} className="flex flex-wrap justify-center gap-2">
          {LEGAL.map((d) => (
            <a
              key={d.slug}
              href={`/legal/${d.slug}`}
              aria-current={d.slug === doc.slug ? "page" : undefined}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium transition-all",
                d.slug === doc.slug ? "border-black bg-black text-white" : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400",
              )}
            >
              {d.short}
            </a>
          ))}
        </nav>
      </PageHero>
      <GridSection className="border-b">
        <GridColumn className="grid gap-10 border-x px-4 py-14 sm:px-10 lg:grid-cols-[200px_minmax(0,1fr)]">
          <nav aria-label={c.toc} className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">{c.toc}</p>
            <ol className="mt-3 space-y-2 text-sm">
              {doc.sections.map((s, i) => (
                <li key={s.id}><a href={`#${s.id}`} className="text-neutral-500 hover:text-neutral-900">{i + 1}. {s.title}</a></li>
              ))}
            </ol>
          </nav>
          <article className="flex max-w-2xl flex-col gap-10">
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{c.draft}</p>
            <p className="text-lg text-neutral-600">{doc.intro}</p>
            {doc.sections.map((s, i) => (
              <section key={s.id} className="flex flex-col gap-4">
                <h2 id={s.id} className="font-display scroll-mt-24 text-2xl font-medium text-neutral-900">{i + 1}. {s.title}</h2>
                {s.body.map((b) => <p key={b} className="text-base leading-relaxed text-neutral-600">{b}</p>)}
                {s.table && <DataTable caption={s.title} head={s.table.head} rows={s.table.rows} />}
                {s.callout && (
                  <p className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                    <Info aria-hidden className="size-4 shrink-0" />{s.callout}
                  </p>
                )}
              </section>
            ))}
          </article>
        </GridColumn>
      </GridSection>
    </>
  );
}
