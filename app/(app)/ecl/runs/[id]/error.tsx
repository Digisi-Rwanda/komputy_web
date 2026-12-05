"use client";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";

export default function RunError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EmptyState icon={TriangleAlert} title="This run didn't load" className="mx-auto mt-10 max-w-lg border border-line bg-white"
      actions={<><Button variant="primary" onClick={reset}>Try again <RotateCcw strokeWidth={1.5} className="size-3.5" /></Button><Button href="/ecl/runs">Back to runs</Button></>}>
      Nothing was changed. {error.digest ? `Reference ${error.digest}.` : "Try again in a moment."}
    </EmptyState>
  );
}
