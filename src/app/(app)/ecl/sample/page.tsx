import type { Metadata } from "next";
import { Suspense } from "react";
import { SampleChooser, SampleRun } from "@/components/komputy/ecl/sample";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Try with sample data" };

// Sample data entry: chooser, or `?run=1` to create the sample run.
export default async function SamplePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const run = one((await searchParams).run);
  return run ? (
    <PageShell title="Preparing a sample run" breadcrumbs={[{ name: "Expected Credit Loss", href: "/ecl" }, { name: "Sample run" }]}><SampleRun /></PageShell>
  ) : (
    <PageShell title="Run your first calculation" description="Try a full run on sample data, or start with your own files." breadcrumbs={[{ name: "Expected Credit Loss", href: "/ecl" }, { name: "Get started" }]}>
      <Suspense><SampleChooser /></Suspense>
    </PageShell>
  );
}
