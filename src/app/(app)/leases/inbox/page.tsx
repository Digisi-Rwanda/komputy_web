import type { Metadata } from "next";
import { Inbox } from "@/components/komputy/leases/inbox";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";

export const metadata: Metadata = { title: "Approvals inbox" };

// LC-01.
export default function InboxPage() {
  return <LeasesHeader tabs title="Inbox" description="Items waiting for your approval. You can't approve what you prepared."><Inbox /></LeasesHeader>;
}
