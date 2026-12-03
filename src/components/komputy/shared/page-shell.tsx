"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeader, type Breadcrumb } from "@/components/blocks/app-shell/page-header";
import { PageNavTabs } from "@/components/blocks/app-shell/page-nav-tabs";
import { nextLink } from "@/components/komputy/shared/next-link";
import { backFor } from "@/lib/nav";

export interface PageShellProps {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  actions?: ReactNode;
  tabs?: { name: string; href: string }[];
  /** href or name of the active tab; defaults to the current path. */
  activeTab?: string;
  /** Back arrow target; defaults to the parent from the path (lib/nav backFor). `false` hides it. */
  back?: { href: string; label: string } | false;
  children: ReactNode;
}

/** Standard signed-in page frame: padding, max width, header, optional route tabs. */
export function PageShell({ title, description, breadcrumbs, actions, tabs, activeTab, back, children }: PageShellProps) {
  const path = usePathname();
  const b = back === false ? undefined : (back ?? backFor(path));
  const active = tabs?.find((t) => t.href === activeTab || t.name === activeTab)?.href ?? path;
  return (
    <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-5">
        <PageHeader title={title} description={description} breadcrumbs={breadcrumbs} actions={actions} backHref={b?.href} backLabel={b?.label} renderLink={nextLink} />
        {tabs && tabs.length > 0 && <PageNavTabs tabs={tabs} activeHref={active} renderLink={nextLink} />}
      </div>
      {/* gentle entrance on navigation (6px rise + fade, 400ms); off for reduced motion */}
      <div className="motion-safe:animate-slide-up-fade flex flex-col gap-6 [--offset:6px] [animation-duration:400ms] [animation-fill-mode:both]">{children}</div>
    </div>
  );
}
