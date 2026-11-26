import type { Metadata } from "next";
import { MonthEndClose } from "@/components/komputy/leases/close";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";

export const metadata: Metadata = { title: "Month end close" };

export default function ClosePage() {
  return <LeasesHeader tabs title="Month end close" description="Guided close with owners for each step."><MonthEndClose /></LeasesHeader>;
}
