import type { Metadata } from "next";
import { SetupScreen } from "@/components/app/screens/setup/SetupScreen";

export const metadata: Metadata = { title: "Setup · Expected Credit Loss · Komputy", robots: { index: false } };

// Read-only state comes from the session's role (server permission ecl.review), not the URL.
export default function Page() {
  return <SetupScreen />;
}
