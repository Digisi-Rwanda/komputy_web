import type { Metadata } from "next";
import { Suspense } from "react";
import { EadScreen } from "@/components/app/screens/new-run/EadScreen";

export const metadata: Metadata = { title: "New run · EAD · Komputy", robots: { index: false } };

// ?run=<id>; &step=reconciliation|checks|loans|exceptions, &loan=<loanId> for the rundown.
export default function Page() {
  return <Suspense><EadScreen /></Suspense>;
}
