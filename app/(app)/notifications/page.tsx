import { Suspense } from "react";
import type { Metadata } from "next";
import { Notifications } from "@/components/app/screens/notifications/Notifications";

export const metadata: Metadata = {
  title: "Notifications · Komputy",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <Notifications />
    </Suspense>
  );
}
