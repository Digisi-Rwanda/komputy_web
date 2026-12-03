"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CircleHelp, KeyRound, LogOut, Bell, Building2, Search, User } from "lucide-react";
import { AppShell } from "@/components/blocks/app-shell/app-shell";
import { RailButton, railWideTile, useRailWide, type SidebarSection } from "@/components/blocks/app-shell/app-sidebar";
import { UserMenu, type UserMenuItem } from "@/components/blocks/app-shell/user-menu";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { nextLink } from "@/components/komputy/shared/next-link";
import { CommandPalette } from "@/components/komputy/shell/command-palette";
import { NotificationBell } from "@/components/komputy/shell/notification-bell";
import { activeHrefFor } from "@/components/komputy/shell/nav";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth/session";
import { useRealtime } from "@/lib/realtime";

const iconBtn = "text-content-subtle hover:bg-bg-subtle hover:text-content-emphasis inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
// rail-sized tiles for the bell (it renders its own button) on the navy rail
const railBell = "relative flex size-11 items-center justify-center rounded-2xl text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-brand-400";
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/** Signed-in frame shared by the workspace app and the platform console. Redirects to /sign-in when signed out. */
export function KomputyShell({ sections, sectionForPath, brand, header, sidebarFooter, banners, notifications = true, children }: {
  sections: SidebarSection[]; sectionForPath?: (path: string) => string | undefined; brand?: ReactNode;
  header: ReactNode; sidebarFooter?: ReactNode; banners?: ReactNode; notifications?: boolean; children: ReactNode;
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
      else if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target)) { e.preventDefault(); setPalette(true); }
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

  return (
    // pinned to the viewport: stray absolute elements (hidden selects, sr-only captions) can never stretch the page and expose a blank strip below
    <div className="fixed inset-0 overflow-hidden">
      <AppShell
        sidebar={{
          sections,
          activeHref: activeHrefFor(path, sections),
          fallbackSection: sectionForPath?.(path),
          brand: brand ?? <Link href="/hub" aria-label="Product Hub" className="rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand-400"><KomputyLogo showWordmark={false} tone="light" /></Link>,
          header,
          footer: sidebarFooter,
          railFooter: (
            <>
              <RailButton label="Help" onClick={() => router.push("/contact?topic=support")}><CircleHelp className="size-[18px]" /></RailButton>
              <RailExtras notifications={notifications} user={user} items={items} />
            </>
          ),
          onSearch: () => setPalette(true),
          renderLink: nextLink,
          className: "dark",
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
        {banners}
        <div id="main">{children}</div>
      </AppShell>
      <CommandPalette open={palette} onOpenChange={setPalette} />
    </div>
  );
}

/** Bell and account at the foot of the rail; with names when the rail is wide. */
function RailExtras({ notifications, user, items }: { notifications: boolean; user: { name: string; email: string }; items: UserMenuItem[] }) {
  const wide = useRailWide();
  return (
    <>
      {notifications && <NotificationBell className={cn(railBell, wide && railWideTile)} side="right" align="end" label={wide ? "Notifications" : undefined} />}
      <UserMenu
        user={user}
        items={items}
        renderLink={nextLink}
        side="right"
        align="end"
        showDetails={wide}
        className={wide ? "mt-1 rounded-xl hover:bg-white/[0.07] data-[state=open]:bg-white/[0.07]" : "my-1 rounded-full ring-2 ring-white/10 hover:opacity-100 hover:ring-brand-400/50"}
      />
    </>
  );
}
