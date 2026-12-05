import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewScreen } from "@/components/app/screens/new-run/ReviewScreen";

export const metadata: Metadata = { title: "New run · Review · Komputy", robots: { index: false } };

// ?run=<id>
export default function Page() {
  return <Suspense><ReviewScreen /></Suspense>;
}
