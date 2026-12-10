import { Suspense } from "react";
import type { Metadata } from "next";
import { AddLeases } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Add leases · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  const b = (await searchParams).batch;
  return <AddLeases batch={typeof b === "string" && /^[\w-]{1,40}$/.test(b) ? b : undefined} />;
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>;
}
