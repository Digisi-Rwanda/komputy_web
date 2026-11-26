import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareView } from "@/components/komputy/ecl-run/compare";
import { PageShell } from "@/components/komputy/shared/page-shell";

export const metadata: Metadata = { title: "Compare runs" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Compare runs (R9).
export default async function ComparePage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <PageShell title="Compare runs" breadcrumbs={[{ name: "Expected Credit Loss", href: "/ecl" }, { name: "Runs", href: "/ecl/runs" }, { name: "Compare" }]}>
      <Suspense><CompareView a={one(sp.a)} b={one(sp.b)} /></Suspense>
    </PageShell>
  );
}
