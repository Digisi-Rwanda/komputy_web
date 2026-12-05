import type { Metadata } from "next";
import { Suspense } from "react";
import { ComputeScreen } from "@/components/app/screens/new-run/ComputeScreen";

export const metadata: Metadata = { title: "New run · Compute · Komputy", robots: { index: false } };

// ?run=<id>; progress from SSE ecl.run.progress plus a 5s poll.
export default function Page() {
  return <Suspense><ComputeScreen /></Suspense>;
}
