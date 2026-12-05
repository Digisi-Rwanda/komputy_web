"use client";
import { SearchX } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";

export default function RunNotFound() {
  return (
    <EmptyState icon={SearchX} title="We couldn't find that run, segment or loan" className="mx-auto mt-10 max-w-lg border border-line bg-white"
      actions={<><Button variant="primary" href="/ecl/runs">All runs</Button><Button href="/ecl/runs/RUN-0143">Open RUN-0143</Button></>}>
      Check the ID in the address bar. Runs you don&apos;t have access to also show this page.
    </EmptyState>
  );
}
