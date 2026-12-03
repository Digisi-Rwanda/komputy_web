"use client";

import { cn } from "@/lib/utils";
import { useState, type ReactNode } from "react";
import {
  AppSidebar,
  SidebarMobileTrigger,
  type AppSidebarProps,
} from "./app-sidebar";

export interface AppShellProps {
  sidebar: Omit<AppSidebarProps, "mobileOpen" | "onMobileOpenChange">;
  /** Right side of the mobile top bar, e.g. `<UserMenu />`. */
  mobileBarEnd?: ReactNode;
  /** Brand mark shown in the mobile top bar. */
  mobileBarStart?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

/**
 * Sidebar + inset content card (desktop), top bar + drawer (mobile).
 * Fills its parent; give it `h-dvh` for a full page.
 */
export function AppShell({
  sidebar,
  mobileBarStart,
  mobileBarEnd,
  children,
  className,
  contentClassName,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className={cn("bg-bg-muted lg:bg-mint-200 flex h-full min-h-0 w-full", className)}>
      <AppSidebar
        {...sidebar}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />
      <div className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
        <div className="border-border-subtle bg-bg-default/85 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur-md lg:hidden">
          <SidebarMobileTrigger onClick={() => setMobileOpen(true)} />
          <div className="min-w-0 flex-1">{mobileBarStart}</div>
          {mobileBarEnd}
        </div>
        <main
          className={cn(
            "bg-bg-muted min-h-0 flex-1 overflow-y-auto lg:rounded-[24px] lg:shadow-card lg:ring-1 lg:ring-navy-900/5",
            contentClassName,
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
