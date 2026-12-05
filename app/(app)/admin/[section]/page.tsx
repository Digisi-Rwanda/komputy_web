import { AdminRequests } from "@/components/app/screens/admin/Requests";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ADMIN_TABS } from "@/components/app/screens/admin/tabs";
import { Members } from "@/components/app/screens/admin/Members";
import { AdminSecurity } from "@/components/app/screens/admin/Security";
import { AdminAudit, AdminDanger, AdminPlan, AdminProfile } from "@/components/app/screens/admin/Workspace";

const label = (s: string) => ADMIN_TABS.find((t) => t[1] === s)?.[0];
export const generateStaticParams = () => ADMIN_TABS.map(([, section]) => ({ section }));

export async function generateMetadata({ params }: PageProps<"/admin/[section]">): Promise<Metadata> {
  const { section } = await params;
  return { title: `${label(section) ?? "Not found"} · Admin · Komputy`, robots: { index: false } };
}

const SCREENS: Record<string, React.ComponentType> = { members: Members, security: AdminSecurity, profile: AdminProfile, plan: AdminPlan, requests: AdminRequests, audit: AdminAudit, danger: AdminDanger };

export default async function Page({ params }: PageProps<"/admin/[section]">) {
  const Screen = SCREENS[(await params).section];
  if (!Screen) notFound();
  return <Suspense><Screen /></Suspense>;
}
