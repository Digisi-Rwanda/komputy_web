import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RunDetail } from "@/components/komputy/ecl-run/run-detail";
import { RUN_TABS } from "@/components/komputy/ecl-run/run-tabs";

type Props = { params: Promise<{ runId: string; tab: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Run ${(await params).runId.slice(-4)}` };
}

// Run detail (R1-R8): the client reads the run from the API.
export default async function RunDetailPage({ params }: Props) {
  const { runId, tab } = await params;
  if (!RUN_TABS.some(([t]) => t === tab)) notFound();
  return <RunDetail runId={runId} tab={tab} />;
}
