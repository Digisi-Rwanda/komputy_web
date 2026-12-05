import type { Metadata } from "next";
import { LeaseImports } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease imports · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseImports />;
}
