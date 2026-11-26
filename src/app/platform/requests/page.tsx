import type { Metadata } from "next";
import { RequestsPipeline } from "@/components/komputy/platform/requests-pipeline";

export const metadata: Metadata = { title: "Requests" };

export default function Page() {
  return <RequestsPipeline />;
}
