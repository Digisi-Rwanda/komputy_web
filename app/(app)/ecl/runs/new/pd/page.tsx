import type { Metadata } from "next";
import { Suspense } from "react";
import { PdScreen } from "@/components/app/screens/new-run/PdScreen";

export const metadata: Metadata = { title: "New run · PD · Komputy", robots: { index: false } };

// ?run=<id>; &tab=checks|loans|terms&step=0|1|3|4|5|7 deep-link the review tabs.
export default function Page() {
  return <Suspense><PdScreen /></Suspense>;
}
