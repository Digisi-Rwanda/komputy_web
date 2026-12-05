import type { Metadata } from "next";
import { LeasesOverview } from "@/components/app/screens/leases/Overview";

export const metadata: Metadata = { title: "Lease Accounting · Komputy", robots: { index: false } };

export default function Page() {
  return <LeasesOverview />;
}
