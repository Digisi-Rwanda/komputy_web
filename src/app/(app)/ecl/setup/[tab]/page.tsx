import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SetupTab } from "@/components/komputy/ecl/setup";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { TABS } from "@/lib/nav";

export const metadata: Metadata = { title: "ECL setup" };

const LABELS: Record<string, string> = { segments: "Segments", collateral: "Collateral types", thresholds: "Validation thresholds", templates: "Templates & defaults" };

export default async function EclSetupPage({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  if (!LABELS[tab]) notFound();
  return (
    <PageShell title="Setup" breadcrumbs={[{ name: "Expected Credit Loss", href: "/ecl" }, { name: "Setup" }]}
      tabs={TABS.eclSetup.map((t) => ({ name: LABELS[t], href: `/ecl/setup/${t}` }))} activeTab={`/ecl/setup/${tab}`}>
      <SetupTab tab={tab} />
    </PageShell>
  );
}
