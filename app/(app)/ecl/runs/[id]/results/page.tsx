import { Suspense } from "react";
import type { Metadata } from "next";
import { ResultsScreen } from "@/components/app/screens/run/ResultsScreen";
import RunLoading from "../loading";

type P = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Results · Komputy", robots: { index: false } };

async function Body({ params }: P) {
  return <ResultsScreen id={(await params).id} />;
}

export default function Page(props: P) {
  return <Suspense fallback={<RunLoading />}><Body {...props} /></Suspense>;
}
