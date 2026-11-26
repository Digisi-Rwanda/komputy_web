import type { Metadata } from "next";
import { PlatformAudit } from "@/components/komputy/platform/ops";

export const metadata: Metadata = { title: "Platform audit" };

export default function Page() {
  return <PlatformAudit />;
}
