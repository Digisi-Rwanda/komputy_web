import { Suspense } from "react";
import type { Metadata } from "next";
import { NewLease } from "@/components/app/screens/leases/NewLease";
import { STEP_KEYS } from "@/lib/app/routes";

export const metadata: Metadata = { title: "New lease · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const id = typeof sp.id === "string" ? sp.id : undefined;
  return <NewLease key={id ?? "new"} id={id} step={STEP_KEYS.find((k) => k === sp.step)} />;
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>;
}
