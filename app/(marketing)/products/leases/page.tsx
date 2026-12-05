import type { Metadata } from "next";
import { ProductPage } from "@/components/product/ProductPage";
import { LeaseIntake, LeaseScreen, leasePanels, leaseReports } from "@/components/product/LeasesUi";
import { leases } from "@/lib/content/products/leases";

export const metadata: Metadata = {
  title: "IFRS 16 lease accounting software | Komputy",
  description: "Every lease in one register: contracts in, right-of-use schedules, journals and disclosures out, every value linked to its source.",
};

export default function LeasesPage() {
  return <ProductPage p={leases} crumb="Lease Accounting · IFRS 16" screen={<LeaseScreen />} special={<LeaseIntake />} specialFirst panels={leasePanels} reports={leaseReports} />;
}
