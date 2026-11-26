import type { Metadata } from "next";
import { Journals } from "@/components/komputy/leases/journals";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";

export const metadata: Metadata = { title: "Journals" };

export default function JournalsPage() {
  return <LeasesHeader title="Journals" description="Monthly batches generated at close. Export to your ERP and record the posting."><Journals /></LeasesHeader>;
}
