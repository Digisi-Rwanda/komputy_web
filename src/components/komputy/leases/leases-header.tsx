"use client";

import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { Button } from "@/components/ui/button";
import { month } from "@/lib/format";
import { currentPeriod, usePeriods } from "@/lib/leases/close";
import { useInbox } from "@/lib/leases/inbox";
import { LinkButton } from "./lease-ui";

export const leaseTabs = (waiting?: number) => [
  { name: "Overview", href: "/leases" },
  { name: "Register", href: "/leases/register" },
  { name: waiting == null ? "Inbox" : `Inbox (${waiting})`, href: "/leases/inbox" },
  { name: "Close", href: "/leases/close" },
];

/** Shared Lease Accounting frame: IFRS 16 + open period chips, New lease action, module tabs. */
export function LeasesHeader({
  title = "Lease Accounting",
  description,
  actions,
  newDisabled,
  tabs = false,
  children,
}: {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  newDisabled?: boolean;
  tabs?: boolean;
  children: ReactNode;
}) {
  const period = currentPeriod(usePeriods().data);
  const waiting = useInbox().data?.waiting.length;
  return (
    <PageShell
      title={title}
      breadcrumbs={[
        { name: "Lease Accounting", href: "/leases" },
        { name: title === "Lease Accounting" ? "Overview" : title },
      ]}
      description={
        <span className="flex flex-wrap items-center gap-2">
          {description && <span>{description}</span>}
          <Chip>IFRS 16 (2019)</Chip>
          {period && <Chip>Period {month(period)}</Chip>}
        </span>
      }
      actions={
        actions ??
        (newDisabled ? (
          <Button
            className="h-8 w-auto border-transparent bg-bg-inverted/50 px-3 text-content-inverted [&_svg]:size-4"
            icon={<Plus className="size-4" />}
            text="New lease"
            disabledTooltip="Finish setup first"
          />
        ) : (
          <LinkButton href="/leases/new" icon={<Plus className="size-4" />}>
            New lease
          </LinkButton>
        ))
      }
      tabs={tabs ? leaseTabs(waiting) : undefined}
    >
      {children}
    </PageShell>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border-subtle bg-bg-muted px-1.5 py-0.5 text-xs text-content-subtle">
      {children}
    </span>
  );
}
