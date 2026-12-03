"use client";

import Link from "next/link";
import { SettingsLayout } from "@/components/blocks/dashboard/settings-section";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { Appearance } from "@/components/komputy/workspace/account/appearance";
import { EmailTemplates } from "@/components/komputy/workspace/account/emails";
import { ACCOUNT_LABEL, ACCOUNT_TABS, type AccountTab } from "@/components/komputy/workspace/account/labels";
import { NotificationPrefs } from "@/components/komputy/workspace/account/notification-prefs";
import { AccountProfile } from "@/components/komputy/workspace/account/profile";
import { AccountSecurity } from "@/components/komputy/workspace/account/security";
import { MyWorkspaces } from "@/components/komputy/workspace/account/workspaces";
import { cn } from "@/lib/utils";

function AccountNav({ tab }: { tab: AccountTab }) {
  return (
    <nav aria-label="Account" className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col">
      {ACCOUNT_TABS.map((t) => (
        <Link key={t} href={`/account/${t}`} aria-current={t === tab ? "page" : undefined}
          className={cn("focus-visible:ring-border-emphasis shrink-0 rounded-full px-3.5 py-2 text-sm outline-none transition-colors focus-visible:ring-2", t === tab ? "bg-bg-default text-content-emphasis font-medium shadow-card ring-1 ring-navy-900/5" : "text-content-default hover:bg-bg-subtle hover:text-content-emphasis")}>
          {ACCOUNT_LABEL[t]}
        </Link>
      ))}
    </nav>
  );
}

/** NA2-NA6 personal settings, dub style: sub nav on the left, setting sections on the right. */
export function AccountPage({ tab, mfaRequired }: { tab: AccountTab; mfaRequired?: boolean }) {
  const body = {
    profile: <AccountProfile />,
    emails: <EmailTemplates />,
    security: <AccountSecurity mfaRequired={mfaRequired} />,
    notifications: <NotificationPrefs />,
    appearance: <Appearance />,
    workspaces: <MyWorkspaces />,
  }[tab];
  return (
    <PageShell title={ACCOUNT_LABEL[tab]} breadcrumbs={[{ name: "Account", href: "/account/profile" }, { name: ACCOUNT_LABEL[tab] }]}>
      <SettingsLayout nav={<AccountNav tab={tab} />}><div className="flex max-w-3xl flex-col gap-6">{body}</div></SettingsLayout>
    </PageShell>
  );
}
