import type { Metadata } from "next";
import { ServicesEditor } from "@/components/komputy/platform/services-editor";

export const metadata: Metadata = { title: "Services & plans" };

export default function Page() {
  return <ServicesEditor />;
}
