import type { Metadata } from "next";
import { RequestsPipeline } from "@/components/app/platform/requests-pipeline";

export const metadata: Metadata = { title: "Requests" };

export default function Page() {
  return <RequestsPipeline />;
}
