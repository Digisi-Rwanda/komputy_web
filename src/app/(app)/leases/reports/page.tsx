import type { Metadata } from "next";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";
import { LeaseReports } from "@/components/komputy/leases/reports";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return <LeasesHeader title="Reports" description="Roll forward, maturity and IFRS 16 disclosures for the open period."><LeaseReports /></LeasesHeader>;
}
