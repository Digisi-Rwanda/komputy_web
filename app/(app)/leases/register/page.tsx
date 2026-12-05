import { Suspense } from "react";
import type { Metadata } from "next";
import { LeaseRegister, type View } from "@/components/app/screens/leases/Register";

export const metadata: Metadata = { title: "Lease register · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;
const VIEWS: View[] = ["all", "active", "drafts", "pending", "expiring"];

async function Body({ searchParams }: { searchParams: SP }) {
  const v = (await searchParams).view;
  const view = VIEWS.find((x) => x === v) ?? "all";
  return <LeaseRegister key={view} view={view} />;
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>;
}
