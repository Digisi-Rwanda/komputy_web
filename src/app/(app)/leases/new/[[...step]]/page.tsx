import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NewLease } from "@/components/komputy/leases/new-lease";
import { NewLeaseEntry } from "@/components/komputy/leases/new/chooser";
import { LEASE_WIZARD_STEPS } from "@/lib/nav";

export const metadata = { title: "New lease" };

export function generateStaticParams() {
  return [{ step: [] }, ...LEASE_WIZARD_STEPS.map((s) => ({ step: [s] }))];
}

// LB-01/02. /leases/new is the chooser (?mode=manual|contracts|import, ?draft=<id>&step=N); /leases/new/<step> is the wizard.
export default async function NewLeasePage({ params }: { params: Promise<{ step?: string[] }> }) {
  const s = (await params).step?.[0];
  if (!s) return <Suspense><NewLeaseEntry /></Suspense>;
  const step = LEASE_WIZARD_STEPS.find((x) => x === s);
  if (!step) notFound();
  return <NewLease step={step} />;
}
