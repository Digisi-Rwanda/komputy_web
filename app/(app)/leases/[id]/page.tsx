import { Suspense } from "react";
import type { Metadata } from "next";
import { LeaseDetail } from "@/components/app/screens/leases/LeaseDetail";

type P = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Lease · Komputy", robots: { index: false } };

async function Body({ params }: P) {
  const { id } = await params;
  return <LeaseDetail key={id} id={id} />;
}

export default function Page({ params }: P) {
  return <Suspense><Body params={params} /></Suspense>;
}
