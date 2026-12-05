import type { Metadata } from "next";
import { LeaseSetup } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease setup · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseSetup />;
}
