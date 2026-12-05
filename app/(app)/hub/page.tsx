import { Suspense } from "react";
import type { Metadata } from "next";
import { Hub } from "@/components/app/screens/hub/Hub";
import { Welcome } from "@/components/app/screens/hub/Welcome";

export const metadata: Metadata = {
  title: "Hub · Komputy",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <Hub />
      <Suspense>
        <Welcome />
      </Suspense>
    </>
  );
}
