import { notFound } from "next/navigation";
import { AccountPage } from "@/components/komputy/workspace/account/account-page";
import { ACCOUNT_LABEL, ACCOUNT_TABS, type AccountTab } from "@/components/komputy/workspace/account/labels";

export function generateStaticParams() {
  return ACCOUNT_TABS.map((tab) => ({ tab }));
}

export async function generateMetadata({ params }: { params: Promise<{ tab: string }> }) {
  return { title: `${ACCOUNT_LABEL[(await params).tab as AccountTab] ?? "Account"} · Account` };
}

// `?mfa=required` previews the workspace-enforced MFA state on the security tab.
export default async function Page({ params, searchParams }: { params: Promise<{ tab: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tab = (await params).tab as AccountTab;
  if (!ACCOUNT_TABS.includes(tab)) notFound();
  return <AccountPage tab={tab} mfaRequired={(await searchParams).mfa === "required"} />;
}
