"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import { useEclAccess, useQuota } from "@/lib/ecl/runs";

/** New run, gated by the monthly run quota (GET /ecl/runs/quota) and the prepare permission. */
export function RunsActions() {
  const { data: q } = useQuota();
  const { canPrepare } = useEclAccess();
  const readOnly = q && q.state !== "active" && q.state !== "trial";
  const full = q?.limit != null && q.used >= q.limit;
  const why = !canPrepare ? "You need the ECL analyst role to create runs." : readOnly ? "ECL is read-only for this workspace." : full ? `Quota reached: ${q!.used} of ${q!.limit} ${q!.unit}. Upgrade your plan or wait for next month.` : null;
  if (why || !q) return <Button size="sm" className="w-fit" icon={<Plus className="size-4" />} text="New run" disabledTooltip={why ?? "Checking your quota"} />;
  return <LinkButton href="/ecl/runs/new" variant="primary" icon={<Plus aria-hidden />}>New run</LinkButton>;
}
