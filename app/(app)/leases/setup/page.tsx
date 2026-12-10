import type { Metadata } from "next";
import { LeaseSetup } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease settings · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseSetup />;
}
