import type { Metadata } from "next";
import { ActivityPage } from "@/components/komputy/workspace/activity/activity-page";

export const metadata: Metadata = { title: "Activity" };

export default function Page() {
  return <ActivityPage />;
}
