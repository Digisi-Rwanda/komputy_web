import type { Metadata } from "next";
import { ServicesEditor } from "@/components/app/platform/services-editor";

export const metadata: Metadata = { title: "Services & plans" };

export default function Page() {
  return <ServicesEditor />;
}
