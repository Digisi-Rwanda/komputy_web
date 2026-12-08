import { Suspense } from "react";
import type { Metadata } from "next";
import { AuditScreen } from "@/components/app/screens/run/AuditScreen";
import { AUDIT_TABS } from "@/lib/app/routes";
import RunLoading from "../loading";

type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const tabOf = (t: unknown) => (typeof t === "string" && t in AUDIT_TABS ? (t as keyof typeof AUDIT_TABS) : "audit");

export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  return { title: `${AUDIT_TABS[tabOf((await searchParams).tab)]} · Komputy`, robots: { index: false } };
}

async function Body({ params, searchParams }: P) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  return <AuditScreen id={id} tab={tabOf(sp.tab)} />;
}

export default function Page(props: P) {
  return <Suspense fallback={<RunLoading />}><Body {...props} /></Suspense>;
}
