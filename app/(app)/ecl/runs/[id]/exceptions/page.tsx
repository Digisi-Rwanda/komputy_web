import { Suspense } from "react";
import type { Metadata } from "next";
import { ExceptionsScreen } from "@/components/app/screens/run/ExceptionsScreen";
import RunLoading from "../loading";

type P = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Exceptions · Komputy", robots: { index: false } };

async function Body({ params }: P) {
  return <ExceptionsScreen id={(await params).id} />;
}

export default function Page(props: P) {
  return <Suspense fallback={<RunLoading />}><Body {...props} /></Suspense>;
}
