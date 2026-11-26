import type { Metadata } from "next";
import { ResetForm } from "@/components/komputy/auth/reset-forms";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPage({ searchParams }: PageProps<"/reset-password">) {
  return <ResetForm token={one((await searchParams).token) || "demo"} />;
}
