import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Section } from "@/components/atoms/Section";
import { ArrowLink } from "@/components/atoms/Button";
import { Breadcrumb } from "@/components/molecules/Breadcrumb";
import { RiseLines } from "@/components/motion/RiseLines";
import { UpdateBody } from "@/components/updates/UpdateBody";
import { updates, formatDate } from "@/lib/content/updates";

export const generateStaticParams = () => updates.map((u) => ({ slug: u.slug }));

export async function generateMetadata({ params }: PageProps<"/updates/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const u = updates.find((x) => x.slug === slug);
  return u ? { title: u.title, description: u.summary } : {};
}

// params read inside <Suspense> so the shell stays instant (Cache Components); all values are prerendered via generateStaticParams.
export default function UpdatePage({ params }: PageProps<"/updates/[slug]">) {
  return <Suspense>{params.then(({ slug }) => <UpdatePageBody slug={slug} />)}</Suspense>;
}

function UpdatePageBody({ slug }: { slug: string }) {
  const i = updates.findIndex((u) => u.slug === slug);
  if (i < 0) notFound();
  const u = updates[i];
  // list is newest first: "newer" is the previous index
  const newer = updates[i - 1];
  const older = updates[i + 1];

  return (
    <>
      <Section marks={false} label="Update" inner="pt-14 pb-16 lg:pt-20 lg:pb-24">
        <Breadcrumb items={[{ label: "Updates", href: "/updates" }, { label: u.category, href: `/updates?category=${u.category.toLowerCase()}` }, { label: u.title }]} />
        <RiseLines className="mt-8 max-w-[22ch] font-display text-h2">{u.title}</RiseLines>
        <p className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[0.75rem] uppercase">
          <time dateTime={u.date} className="text-muted">{formatDate(u.date)}</time>
          <span className="bg-wash px-2 py-0.5 text-blue">{u.category}</span>
          {u.version && <span>{u.version}</span>}
          {u.tags.map((t) => <span key={t} className="border border-line px-2 py-0.5">{t}</span>)}
        </p>
        <div className="mt-12 border-t border-line pt-12">
          <p className="mb-8 max-w-[60ch] text-lead text-ink">{u.summary}</p>
          <UpdateBody blocks={u.body} />
          {u.product && <ArrowLink href={u.product.href} className="mt-10">Related product: {u.product.label}</ArrowLink>}
        </div>
      </Section>
      <nav aria-label="More updates" className="grid border-b border-line md:grid-cols-2">
        {[older, newer].map((x, k) =>
          x ? (
            <Link key={x.slug} href={`/updates/${x.slug}`} className={`group flex flex-col gap-2 border-line px-5 py-8 transition-colors hover:bg-wash sm:px-10 lg:px-sheet ${k === 0 ? "border-b md:border-r md:border-b-0" : "md:items-end md:text-right"}`}>
              <span className="inline-flex items-center gap-2 font-mono text-tag uppercase text-blue">
                {k === 0 ? <><ArrowLeft className="size-4" aria-hidden /> Older</> : <>Newer <ArrowRight className="size-4" aria-hidden /></>}
              </span>
              <span className="font-display text-h3">{x.title}</span>
            </Link>
          ) : (
            <span key={k} className={k === 0 ? "border-b border-line md:border-r md:border-b-0" : ""} />
          ),
        )}
      </nav>
    </>
  );
}
