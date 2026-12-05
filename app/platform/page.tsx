import type { Metadata } from "next";
import { PlatformOverview } from "@/components/app/platform/overview";

export const metadata: Metadata = { title: "Platform overview" };

export default function Page() {
  return <PlatformOverview />;
}
