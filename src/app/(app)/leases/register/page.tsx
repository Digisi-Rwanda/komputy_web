import type { Metadata } from "next";
import { LeasesHeader } from "@/components/komputy/leases/leases-header";
import { Register } from "@/components/komputy/leases/register";

export const metadata: Metadata = { title: "Lease register" };

// LA-03.
export default async function LeaseRegisterPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  return <LeasesHeader tabs title="Register"><Register initialView={view ?? "all"} /></LeasesHeader>;
}
