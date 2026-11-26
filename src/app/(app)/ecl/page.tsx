import type { Metadata } from "next";
import { EclPage } from "@/components/komputy/ecl/ecl-header";
import { EclOverviewLive } from "@/components/komputy/ecl/overview";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Expected Credit Loss" };

// Overview: the latest computed run, trend by stage, segments, runs in progress. `?empty=1` previews the empty state.
export default async function EclOverviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <EclPage active="/ecl">
      <EclOverviewLive forceEmpty={!!one((await searchParams).empty)} />
    </EclPage>
  );
}
