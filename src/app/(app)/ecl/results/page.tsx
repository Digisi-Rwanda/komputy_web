import type { Metadata } from "next";
import { EclPage } from "@/components/komputy/ecl/ecl-header";
import { ResultsView } from "@/components/komputy/ecl-run/explorer";

export const metadata: Metadata = { title: "Results explorer" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Results explorer (R10-R12): Portfolio, Segment, Loan. Defaults to the latest signed-off run.
export default async function ResultsPage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <EclPage active="/ecl/results" title="Results">
      <ResultsView runId={one(sp.run)} segment={one(sp.segment)} loanId={one(sp.loan)} />
    </EclPage>
  );
}
