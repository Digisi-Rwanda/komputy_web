import type { Metadata } from "next";
import { LeaseInbox } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease inbox · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseInbox />;
}
