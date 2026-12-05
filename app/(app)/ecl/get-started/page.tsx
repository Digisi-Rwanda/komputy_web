import type { Metadata } from "next";
import { GetStarted } from "@/components/app/screens/get-started/GetStarted";

export const metadata: Metadata = {
  title: "Get started · ECL · Komputy",
  robots: { index: false },
};

export default function Page() {
  return <GetStarted />;
}
