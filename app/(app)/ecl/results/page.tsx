import { Suspense } from "react";
import type { Metadata } from "next";
import { LatestResults } from "@/components/app/screens/run/ResultsScreen";

export const metadata: Metadata = { title: "Results · Expected Credit Loss · Komputy", robots: { index: false } };

// The Results nav item opens the latest computed run's explorer (resolved client side: data is fetched with the user's cookies).
export default function Page() {
  return <Suspense><LatestResults /></Suspense>;
}
