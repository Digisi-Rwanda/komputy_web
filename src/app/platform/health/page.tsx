import type { Metadata } from "next";
import { Health } from "@/components/komputy/platform/ops";

export const metadata: Metadata = { title: "Health" };

export default function Page() {
  return <Health />;
}
