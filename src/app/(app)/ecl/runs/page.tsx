import type { Metadata } from "next";
import { RunsView } from "@/components/komputy/ecl/runs-table";

export const metadata: Metadata = { title: "Runs" };

// Runs list (API), quota gate on New run.
export default function RunsPage() {
  return <RunsView />;
}
