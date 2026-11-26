import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Wizard } from "@/components/komputy/ecl/wizard";
import { STEPS, type Step } from "@/data/wizard-steps";

export const metadata: Metadata = { title: "New run" };

// New run wizard: setup, PD, LGD, EAD, review, compute, sign-off.
export default async function NewRunPage({ params }: { params: Promise<{ step?: string[] }> }) {
  const seg = (await params).step?.[0] ?? "setup";
  if (!(STEPS as readonly string[]).includes(seg)) notFound();
  return (
    <Suspense fallback={<div className="m-8 h-[480px] animate-pulse rounded-xl bg-bg-subtle" />}>
      <Wizard step={seg as Step} />
    </Suspense>
  );
}
