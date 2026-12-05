import type { Metadata } from "next";
import { LeaseReports } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease reports · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseReports />;
}
