import { notFound } from "next/navigation";
import { LeaseDetail } from "@/components/komputy/leases/lease-detail";
import { TABS } from "@/lib/nav";

export const metadata = { title: "Lease detail" };

// LB-03/04/05. `leaseId` is the lease id; the component loads it (404s render its error state).
export default async function LeaseDetailPage({ params }: { params: Promise<{ leaseId: string; tab: string }> }) {
  const { leaseId, tab } = await params;
  if (!(TABS.lease as readonly string[]).includes(tab)) notFound();
  return <LeaseDetail leaseId={decodeURIComponent(leaseId)} tab={tab} />;
}
