import type { Metadata } from "next";
import { Rulebook } from "@/components/app/platform/rulebook";

export const metadata: Metadata = { title: "IFRS rulebook" };

export default function Page() {
  return <Rulebook />;
}
