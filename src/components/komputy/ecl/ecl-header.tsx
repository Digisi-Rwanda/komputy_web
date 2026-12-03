"use client";

import type { ReactNode } from "react";
import { Download, Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { PageHeader } from "@/components/blocks/app-shell/page-header";
import { backFor } from "@/lib/nav";
import { PageNavTabs } from "@/components/blocks/app-shell/page-nav-tabs";
import { nextLink } from "@/components/komputy/shared/next-link";
import { StatusBadge } from "@/components/ui/status-badge";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import { useDashboard } from "@/lib/ecl/results";

export const ECL_TABS = [
  { name: "Overview", href: "/ecl" },
  { name: "Runs", href: "/ecl/runs" },
  { name: "Results", href: "/ecl/results" },
];

export function EclDefaultActions() {
  const latest = useDashboard().data?.latest;
  return (
  <>
    <LinkButton
      href="/ecl/runs/new"
      variant="primary"
      icon={<Plus aria-hidden />}
    >
      New run
    </LinkButton>
    {latest && (
      <LinkButton
        href={`/ecl/runs/${latest.id}/outputs`}
        icon={<Download aria-hidden />}
      >
        Latest bundle
      </LinkButton>
    )}
  </>
  );
}

/** Shared ECL header: title, IFRS 9 badge, actions, Overview | Runs | Results tabs. */
export function EclHeader({
  active,
  actions,
  title = "Expected Credit Loss",
  meta,
}: {
  active?: string;
  actions?: ReactNode;
  title?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        {...backProps(usePathname())}
        title={
          <span className="flex flex-wrap items-center gap-2">
            {title}
            {meta ?? (
              <StatusBadge variant="neutral" icon={null}>
                IFRS 9
              </StatusBadge>
            )}
          </span>
        }
        actions={actions ?? <EclDefaultActions />}
        renderLink={nextLink}
      />
      <PageNavTabs tabs={ECL_TABS} activeHref={active} renderLink={nextLink} />
    </div>
  );
}

/** Page frame for ECL module pages (same frame as PageShell, with the ECL header). */
export function EclPage({
  children,
  ...header
}: Parameters<typeof EclHeader>[0] & { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <EclHeader {...header} />
      {children}
    </div>
  );
}


const backProps = (path: string) => { const b = backFor(path); return { backHref: b?.href, backLabel: b?.label }; };
