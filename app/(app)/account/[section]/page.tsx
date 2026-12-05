import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountAppearance, AccountProfile, AccountSecurity } from "@/components/app/screens/account/Account";

const LABEL: Record<string, string> = { profile: "Profile", security: "Security", appearance: "Appearance" };
export const generateStaticParams = () => Object.keys(LABEL).map((section) => ({ section }));

export async function generateMetadata({ params }: PageProps<"/account/[section]">): Promise<Metadata> {
  const { section } = await params;
  return { title: `${LABEL[section] ?? "Not found"} · Account · Komputy`, robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/account/[section]">) {
  const { section } = await params;
  // /account/notifications: the prefs already live on /notifications, send people there.
  if (section === "notifications") redirect("/notifications?prefs=1");
  const Screen = { security: AccountSecurity, profile: AccountProfile, appearance: AccountAppearance }[section];
  if (!Screen) notFound();
  return <Suspense><Screen /></Suspense>;
}
