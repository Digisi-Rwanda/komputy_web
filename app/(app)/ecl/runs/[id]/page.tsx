import { Suspense } from "react";
import type { Metadata } from "next";
import { RunSummary } from "@/components/app/screens/run/RunSummary";
import RunLoading from "./loading";

type P = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Run · Expected Credit Loss · Komputy", robots: { index: false } };

async function Summary({ params }: P) {
  return <RunSummary id={(await params).id} />;
}

export default function Page(props: P) {
  return <Suspense fallback={<RunLoading />}><Summary {...props} /></Suspense>;
}
