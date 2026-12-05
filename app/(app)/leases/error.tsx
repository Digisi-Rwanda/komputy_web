"use client";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <EmptyState icon={AlertTriangle} title="Leases didn’t load" className="mt-10" actions={<><Button variant="primary" onClick={reset}>Try again</Button><Button href="/leases">Back to overview</Button></>}>Nothing was changed. If this keeps happening, check Activity for an outage note.</EmptyState>;
}
