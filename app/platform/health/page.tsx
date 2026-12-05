import type { Metadata } from "next";
import { Health } from "@/components/app/platform/ops";

export const metadata: Metadata = { title: "Health" };

export default function Page() {
  return <Health />;
}
