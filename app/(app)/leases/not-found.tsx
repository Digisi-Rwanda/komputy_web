"use client";
import { SearchX } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";

export default function NotFound() {
  return <EmptyState icon={SearchX} title="Lease not found" className="mt-10" actions={<Button variant="primary" href="/leases">Back to leases</Button>}>No lease has that code in your workspace. It may have been deleted, or the link is mistyped.</EmptyState>;
}
