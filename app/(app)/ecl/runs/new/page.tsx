import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailsScreen } from "@/components/app/screens/new-run/DetailsScreen";

export const metadata: Metadata = { title: "New run · Komputy", robots: { index: false } };

// ?run=<id> reopens a draft; without it Continue creates one.
export default function Page() {
  return <Suspense><DetailsScreen /></Suspense>;
}
