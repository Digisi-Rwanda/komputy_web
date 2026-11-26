import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LockedPage } from "@/components/komputy/workspace/access/locked-page";
import { SERVICE_PAGES } from "@/data/services";
import { SERVICES } from "@/lib/services";
import type { ServiceId } from "@/types/domain";

export function generateStaticParams() { return SERVICES.map((s) => ({ service: s.id })); }
export const metadata: Metadata = { title: "Service not active" };

export default async function LockedServicePage({ params, searchParams }: { params: Promise<{ service: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const id = (await params).service as ServiceId;
  if (!SERVICE_PAGES[id]) notFound();
  const sp = await searchParams;
  return <LockedPage id={id} asMember={sp.as === "member"} requested={sp.state === "requested"} />;
}
