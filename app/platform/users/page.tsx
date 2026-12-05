import type { Metadata } from "next";
import { PlatformUsers } from "@/components/app/platform/users";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <PlatformUsers />;
}
