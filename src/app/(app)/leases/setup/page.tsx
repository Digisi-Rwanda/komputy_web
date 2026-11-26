import type { Metadata } from "next";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";
import { SetupGate } from "@/components/komputy/leases/setup-gate";

export const metadata: Metadata = { title: "Leases setup" };

// LA-01 setup gate (maker-checker per step); trial-ready banner after "Start trial".
export default async function LeasesSetupPage({ searchParams }: { searchParams: Promise<{ step?: string; trial?: string }> }) {
  const { step, trial } = await searchParams;
  return <LeasesHeader title="Setup" newDisabled description="Each step is prepared by one person and approved by another."><SetupGate initialStep={step ?? "policies"} trialStarted={trial === "started"} /></LeasesHeader>;
}
