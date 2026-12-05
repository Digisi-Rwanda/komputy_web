"use client";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";

export default function WizardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState icon={AlertCircle} title="This step didn't load" actions={<><Button variant="primary" onClick={reset}>Try again</Button><Button href="/ecl/runs">Back to runs</Button></>}>
      Your draft is saved. Nothing has been computed.
    </EmptyState>
  );
}
