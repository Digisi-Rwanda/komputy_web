import type { Metadata } from "next";
import { LeaseJournals } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease journals · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseJournals />;
}
