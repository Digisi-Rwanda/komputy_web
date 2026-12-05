import type { Metadata } from "next";
import { LeaseIntake } from "@/components/app/screens/leases/Secondary";

export const metadata: Metadata = { title: "Lease intake · Komputy", robots: { index: false } };

export default function Page() {
  return <LeaseIntake />;
}
