import { Suspense } from "react";
import type { Metadata } from "next";
import { LoanScreen } from "@/components/app/screens/run/LoanScreen";
import RunLoading from "../../../loading";

type P = { params: Promise<{ id: string; loan: string }> };
export const metadata: Metadata = { title: "Loan · Results · Komputy", robots: { index: false } };

async function Body({ params }: P) {
  const { id, loan } = await params;
  return <LoanScreen id={id} loanId={decodeURIComponent(loan)} />;
}

export default function Page(props: P) {
  return <Suspense fallback={<RunLoading />}><Body {...props} /></Suspense>;
}
