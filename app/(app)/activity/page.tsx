import { Suspense } from "react";
import type { Metadata } from "next";
import { Activity } from "@/components/app/screens/activity/Activity";

export const metadata: Metadata = {
  title: "Activity · Komputy",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <Activity />
    </Suspense>
  );
}
