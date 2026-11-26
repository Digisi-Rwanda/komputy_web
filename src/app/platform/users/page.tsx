import type { Metadata } from "next";
import { PlatformUsers } from "@/components/komputy/platform/users";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <PlatformUsers />;
}
