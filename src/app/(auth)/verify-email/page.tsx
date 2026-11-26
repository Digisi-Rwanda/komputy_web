import type { Metadata } from "next";
import { VerifyEmail } from "@/components/komputy/auth/check-email";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Email verified" };

export default async function VerifyPage({ searchParams }: PageProps<"/verify-email">) {
  return <VerifyEmail token={one((await searchParams).token)} />;
}
