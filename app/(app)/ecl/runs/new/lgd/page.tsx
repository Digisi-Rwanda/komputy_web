import type { Metadata } from "next";
import { Suspense } from "react";
import { LgdScreen } from "@/components/app/screens/new-run/LgdScreen";

export const metadata: Metadata = { title: "New run · LGD · Komputy", robots: { index: false } };

// ?run=<id>; &loan=<loanId> opens Loans & Step 1 on that loan; &tab=checks|params|loans|exceptions.
export default function Page() {
  return <Suspense><LgdScreen /></Suspense>;
}
