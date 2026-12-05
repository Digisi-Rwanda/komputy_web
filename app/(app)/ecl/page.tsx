import { Suspense } from "react";
import type { Metadata } from "next";
import { EclHome } from "@/components/app/screens/ecl/EclOverview";

export const metadata: Metadata = { title: "Expected Credit Loss · Komputy", robots: { index: false } };

export default function Page() {
  return <Suspense><EclHome /></Suspense>;
}
