import { Suspense } from "react";
import type { Metadata } from "next";
import { LeasesOverview } from "@/components/app/screens/leases/Overview";
import type { View } from "@/components/app/screens/leases/Register";

export const metadata: Metadata = { title: "Leases · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;
const VIEWS: View[] = ["all", "active", "drafts", "pending", "expiring"];

async function Body({ searchParams }: { searchParams: SP }) {
  const v = (await searchParams).view;
  return <LeasesOverview view={VIEWS.find((x) => x === v) ?? "all"} />;
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>;
}
