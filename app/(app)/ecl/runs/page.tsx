import { Suspense } from "react";
import type { Metadata } from "next";
import { RunsScreen } from "@/components/app/screens/ecl/RunsScreen";

export const metadata: Metadata = { title: "Runs · Expected Credit Loss · Komputy", robots: { index: false } };

export default function Page() {
  return <Suspense><RunsScreen /></Suspense>;
}
