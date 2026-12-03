"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CircleHelp, KeyRound, LogOut, Bell, Building2, Search, User } from "lucide-react";
import { AppShell } from "@/components/blocks/app-shell/app-shell";
import type { SidebarNavGroup } from "@/components/blocks/app-shell/app-sidebar";
import { UserMenu, type UserMenuItem } from "@/components/blocks/app-shell/user-menu";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { nextLink } from "@/components/komputy/shared/next-link";
import { CommandPalette } from "@/components/komputy/shell/command-palette";
import { NotificationBell } from "@/components/komputy/shell/notification-bell";
import { activeHrefFor } from "@/components/komputy/shell/nav";
import { useSession } from "@/lib/auth/session";
import { useRealtime } from "@/lib/realtime";

const iconBtn = "text-content-subtle hover:bg-bg-subtle hover:text-content-emphasis inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
// Active nav item: teal tinted navy pill with teal text and a teal edge bar (bar drawn by the block).
// Navy sidebar: the `dark` class scopes the navy tokens (themes.css .dark) to the sidebar only.
const brandActive = "dark bg-bg-muted text-content-default [&_[aria-current=page]]:!bg-bg-emphasis [&_[aria-current=page]]:text-brand-400 [&_[aria-current=page]_svg]:!text-brand-400";

/** Signed-in frame shared by the workspace app and the platform console. Redirects to /sign-in when signed out. */
export function KomputyShell({ groups, header, sidebarFooter, banners, notifications = true, children }: {
  groups: SidebarNavGroup[]; header: ReactNode; sidebarFooter?: ReactNode; banners?: ReactNode; notifications?: boolean; children: ReactNode;
}) {
  const s = useSession();
  const router = useRouter();
  const path = usePathname();
  const [palette, setPalette] = useState(false);
  useRealtime(s.signedIn && !s.loading);

  useEffect(() => { if (!s.signedIn) router.replace("/sign-in"); }, [s.signedIn, router]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setPalette((v) => !v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!s.signedIn) return null;

  const items: UserMenuItem[] = [
    { name: "Profile", href: "/account/profile", icon: User },
    { name: "Security", href: "/account/security", icon: KeyRound },
    { name: "Notifications", href: "/account/notifications", icon: Bell },
    { name: "My workspaces", href: "/account/workspaces", icon: Building2 },
    { name: "Sign out", icon: LogOut, separator: true, destructive: true, onSelect: () => { void s.signOut().then(() => router.replace("/sign-in")); } },
  ];
  const user = { name: s.user.name, email: s.user.email };

  const tools = (
    <>
      <Link href="/contact?topic=support" aria-label="Help" className={iconBtn}><CircleHelp className="size-4" /></Link>
      {notifications && <NotificationBell className={iconBtn} />}
    </>
  );

  return (
    <div className="h-dvh">
      <AppShell
        sidebar={{
          groups,
          activeHref: activeHrefFor(path, groups),
          header,
          footer: (
            <div className="flex flex-col">
              {sidebarFooter}
              <UserMenu user={user} items={items} renderLink={nextLink} showDetails side="top" align="start" />
            </div>
          ),
          renderLink: nextLink,
          className: brandActive,
        }}
        mobileBarStart={<Link href="/hub" aria-label="Product Hub"><KomputyLogo /></Link>}
        mobileBarEnd={
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Search" onClick={() => setPalette(true)} className={iconBtn}><Search className="size-4" /></button>
            {notifications && <NotificationBell className={iconBtn} />}
            <UserMenu user={user} items={items} renderLink={nextLink} />
          </div>
        }
      >
        <div className="bg-bg-default/80 sticky top-0 z-20 hidden h-14 items-center gap-2 border-b border-navy-900/[0.06] px-5 backdrop-blur-md lg:flex">
          <button type="button" onClick={() => setPalette(true)} className="group text-content-subtle flex h-9 w-full max-w-sm items-center gap-2.5 rounded-full bg-bg-muted px-3.5 text-sm ring-1 ring-inset ring-navy-900/[0.07] transition-[background-color,box-shadow] hover:bg-bg-subtle hover:ring-navy-900/[0.12] outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            <Search className="size-4" aria-hidden />
            <span className="flex-1 text-left">Search or jump to</span>
            <kbd className="bg-pure-white text-content-subtle rounded-full px-2 py-0.5 font-sans text-[11px] font-semibold ring-1 ring-inset ring-navy-900/10">Ctrl K</kbd>
          </button>
          <div className="flex flex-1 items-center justify-end gap-1">{tools}</div>
        </div>
        {banners}
        <div id="main">{children}</div>
      </AppShell>
      <CommandPalette open={palette} onOpenChange={setPalette} />
    </div>
  );
}
