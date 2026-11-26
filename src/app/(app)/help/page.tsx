import type { Metadata } from "next";
import { HelpContent } from "@/components/komputy/workspace/help/help-content";

export const metadata: Metadata = { title: "Help" };

export default function HelpPage() {
  return <HelpContent />;
}
