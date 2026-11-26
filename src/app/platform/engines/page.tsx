import type { Metadata } from "next";
import { Engines } from "@/components/komputy/platform/ops";

export const metadata: Metadata = { title: "Engines" };

export default function Page() {
  return <Engines />;
}
