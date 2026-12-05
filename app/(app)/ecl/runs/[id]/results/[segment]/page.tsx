import { Suspense } from "react";
import type { Metadata } from "next";
import { SegmentScreen } from "@/components/app/screens/run/SegmentScreen";
import RunLoading from "../../loading";

type P = { params: Promise<{ id: string; segment: string }> };
export const metadata: Metadata = { title: "Segment · Results · Komputy", robots: { index: false } };

async function Body({ params }: P) {
  const { id, segment } = await params;
  return <SegmentScreen id={id} slug={decodeURIComponent(segment)} />;
}

export default function Page(props: P) {
  return <Suspense fallback={<RunLoading />}><Body {...props} /></Suspense>;
}
