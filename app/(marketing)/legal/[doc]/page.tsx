import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Section } from "@/components/atoms/Section";
import { Breadcrumb } from "@/components/molecules/Breadcrumb";
import { RiseLines } from "@/components/motion/RiseLines";
import { LegalToc } from "@/components/legal/LegalToc";
import { LegalBody } from "@/components/legal/LegalBody";
import { legal, legalDocs, type LegalDoc } from "@/lib/content/legal";
import { formatDate } from "@/lib/content/updates";
import { cn } from "@/lib/cn";

const isDoc = (d: string): d is LegalDoc => (legalDocs as readonly string[]).includes(d);
export const generateStaticParams = () => legalDocs.map((doc) => ({ doc }));

export async function generateMetadata({ params }: PageProps<"/legal/[doc]">): Promise<Metadata> {
  const { doc } = await params;
  return isDoc(doc) ? { title: legal[doc].title, description: legal[doc].inShort } : {};
}

const btn = "inline-flex h-11 items-center justify-center gap-2 border px-4 font-mono text-[0.72rem] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";

// params read inside <Suspense> so the shell stays instant (Cache Components); all values are prerendered via generateStaticParams.
export default function LegalPage({ params }: PageProps<"/legal/[doc]">) {
  return <Suspense>{params.then(({ doc }) => <LegalPageBody doc={doc} />)}</Suspense>;
}

function LegalPageBody({ doc }: { doc: string }) {
  if (!isDoc(doc)) notFound();
  const d = legal[doc];
  return (
    <>
      <Section label={d.title} inner="pt-14 pb-12 lg:pt-20 lg:pb-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Breadcrumb items={[{ label: "Legal" }, { label: d.title }]} />
            <RiseLines className="mt-6 font-display text-intro">{d.title}</RiseLines>
            <p className="mt-6 font-mono text-tag uppercase">Last updated {formatDate(d.updated)} · Version {d.version}</p>
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <nav aria-label="Legal documents" className="flex flex-wrap">
              {legalDocs.map((k) => (
                <Link key={k} href={`/legal/${k}`} aria-current={k === doc ? "page" : undefined} className={cn(btn, "-ml-px first:ml-0", k === doc ? "border-ink bg-ink text-on-ink" : "border-ink/70 hover:border-coral-ink hover:bg-coral-wash hover:text-coral-ink")}>
                  {legal[k].label}
                </Link>
              ))}
            </nav>
            {/* TODO real file: PDFs are not generated yet */}
            <a href={`/downloads/${doc}.pdf`} download className={cn(btn, "border-ink/70 hover:border-coral-ink hover:bg-coral-wash hover:text-coral-ink")}>
              Download PDF <ArrowDown className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
        <p className="mt-10 flex flex-col gap-2 border-l-2 border-blue bg-wash px-5 py-4 sm:flex-row sm:items-center sm:gap-5">
          <span className="font-mono text-tag uppercase text-blue">In short</span>
          <span>{d.inShort}</span>
        </p>
      </Section>
      <Section label="Document" inner="py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-4 xl:col-span-3">
            <LegalToc sections={d.sections} />
          </div>
          <article className="min-w-0 space-y-14 lg:col-span-8 lg:border-l lg:border-line lg:pl-12 xl:col-span-9">
            {d.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                <h2 id={`${s.id}-h`} className="mb-4 font-display text-h3 lg:text-[1.75rem]">
                  <span className="text-blue">{i + 1}.</span> {s.title}
                </h2>
                <LegalBody blocks={s.blocks} />
              </section>
            ))}
            <a href="#" className="inline-flex min-h-11 items-center gap-2 font-mono text-tag uppercase text-blue hover:underline">
              Back to top <ArrowUp className="size-3.5" aria-hidden />
            </a>
          </article>
        </div>
      </Section>
    </>
  );
}
