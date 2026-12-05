import { Suspense } from "react";
import type { Metadata } from "next";
import { CompareScreen } from "@/components/app/screens/compare/CompareScreen";
import { PageSkeleton } from "@/components/app/screens/locked/ModuleParts";

export const metadata: Metadata = { title: "Compare runs · Expected Credit Loss · Komputy", robots: { index: false } };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: unknown) => (typeof v === "string" && v ? v : undefined);

async function Compare({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <CompareScreen qa={one(sp.a)} qb={one(sp.b)} />;
}

// ?a=<run id or ref>&b=<run id or ref>; defaults to the latest two computed runs
export default function Page({ searchParams }: { searchParams: SP }) {
  return <Suspense fallback={<PageSkeleton />}><Compare searchParams={searchParams} /></Suspense>;
}
