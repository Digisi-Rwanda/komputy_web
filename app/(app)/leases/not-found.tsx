"use client";
import { SearchX } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";

export default function NotFound() {
  return <EmptyState icon={SearchX} title="Lease not found" className="mt-10" actions={<Button variant="primary" href="/leases/register">Back to register</Button>}>No lease has that code in Kivu Commercial Bank. It may have been deleted, or the link is mistyped.</EmptyState>;
}
