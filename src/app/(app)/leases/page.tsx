import type { Metadata } from "next";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";
import { LeasesOverview } from "@/components/komputy/leases/overview";

export const metadata: Metadata = { title: "Lease Accounting" };

// LA-02. `?state=setup|empty|loading` previews the other states.
export default async function LeasesPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return <LeasesHeader tabs><LeasesOverview state={state} /></LeasesHeader>;
}
