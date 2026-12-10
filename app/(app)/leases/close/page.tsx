import { Suspense } from "react";
import type { Metadata } from "next";
import { LeaseClose } from "@/components/app/screens/leases/Close";

export const metadata: Metadata = { title: "Month-end · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  const p = (await searchParams).period;
  return <LeaseClose period={typeof p === "string" && /^\d{4}-\d{2}$/.test(p) ? p : undefined} />;
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>;
}
