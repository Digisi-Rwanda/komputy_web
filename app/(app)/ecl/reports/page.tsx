import { Suspense } from "react";
import type { Metadata } from "next";
import { ReportsScreen } from "@/components/app/screens/reports/ReportsScreen";
import { PageSkeleton } from "@/components/app/screens/locked/ModuleParts";

export const metadata: Metadata = { title: "Reports · Expected Credit Loss · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Reports({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <ReportsScreen initialRun={typeof sp.run === "string" ? sp.run : undefined} />;
}

// ?run=<run id or ref> preselects the run
export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense fallback={<PageSkeleton />}><Reports searchParams={searchParams} /></Suspense>;
}
