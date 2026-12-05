import type { Metadata } from "next";
import { LockedLeases } from "@/components/app/screens/locked/LockedLeases";

export const metadata: Metadata = { title: "Lease Accounting · Access · Komputy", robots: { index: false } };

export default function Page() {
  return <LockedLeases />;
}
