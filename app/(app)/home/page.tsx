import type { Metadata } from "next";
import { Home } from "@/components/app/screens/home/Home";

export const metadata: Metadata = {
  title: "Home · Komputy",
  robots: { index: false },
};

export default function Page() {
  return <Home />;
}
