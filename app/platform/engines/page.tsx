import type { Metadata } from "next";
import { Engines } from "@/components/app/platform/ops";

export const metadata: Metadata = { title: "Engines" };

export default function Page() {
  return <Engines />;
}
