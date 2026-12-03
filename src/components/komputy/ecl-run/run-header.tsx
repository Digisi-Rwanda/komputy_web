"use client";

import { RUN_TABS } from "@/components/komputy/ecl-run/run-tabs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Download, MoreHorizontal } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { Modal } from "@/components/ui/modal";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { RunStatusBadge } from "@/components/komputy/ecl-run/ui";
import { useBundle } from "@/lib/ecl/reports";
import { useDeleteRun, useRerun } from "@/lib/ecl/runs";
import type { EclRun as Run } from "@/lib/ecl/types";
import { isComputed } from "@/lib/entitlements";
import { date } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Queue the workbooks bundle, wait for ecl.bundle.ready, then download it. */
export function BundleButton({ run, variant = "secondary" }: { run: Run; variant?: "secondary" | "primary" }) {
  const b = useBundle();
  return (
    <Button size="sm" variant={variant} className="w-fit" icon={<Download className="size-4" />} text="Download bundle" loading={b.isPending}
      onClick={() => b.mutate({ runId: run.id }, {
        onSuccess: (got) => (got ? toast.success("Bundle ready", { description: `${run.name} bundle.zip` }) : toast("Still building the bundle", { description: "It will appear in Reports, Recent exports." })),
        onError: (e) => toast.error(e.message),
      })} />
  );
}


function RunActions({
  run,
  canDelete,
  canRerun,
}: {
  run: Run;
  canDelete: boolean;
  canRerun: boolean;
}) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const rerun = useRerun(), del = useDeleteRun();
  const item =
    "w-full rounded-md px-2.5 py-1.5 text-left text-sm hover:bg-bg-muted";
  return (
    <>
      <Popover
        openPopover={menu}
        setOpenPopover={setMenu}
        align="end"
        content={
          <div className="grid w-52 p-1">
            {canRerun && (
              <button
                type="button"
                className={cn(item, "text-content-default")}
                onClick={() => {
                  setMenu(false);
                  rerun.mutate({ id: run.id }, {
                    onSuccess: (n) => {
                      toast.success("Rerun created with the same inputs");
                      router.push(`/ecl/runs/new/review?run=${n.id}`);
                    },
                    onError: (e) => toast.error(e.message),
                  });
                }}
              >
                Rerun as new version
              </button>
            )}
            <button
              type="button"
              className={cn(item, "text-content-default")}
              onClick={() => {
                setMenu(false);
                void navigator.clipboard?.writeText(location.href);
                toast.success("Link copied");
              }}
            >
              Copy link
            </button>
            {canDelete && (
              <>
                <div className="my-1 border-t border-border-subtle" />
                <button
                  type="button"
                  className={cn(item, "text-content-error")}
                  onClick={() => {
                    setMenu(false);
                    setConfirm(true);
                  }}
                >
                  Delete run
                </button>
              </>
            )}
          </div>
        }
      >
        <Button
          variant="secondary"
          size="sm"
          icon={<MoreHorizontal className="size-4" />}
          aria-label={`More actions for ${run.name}`}
          className="w-8 px-0"
        />
      </Popover>
      <Modal
        open={confirm}
        onOpenChange={setConfirm}
        title={`Delete ${run.name}?`}
        showTitle
        description="It's removed from lists but kept for audit."
      >
        <p className="px-4 pb-4 text-sm text-content-default">It&apos;s removed from lists but kept for audit.</p>
<div className="flex justify-end gap-2 border-t border-border-subtle bg-bg-muted px-4 py-3">
          <Button
            variant="secondary"
            size="sm"
            text="Cancel"
            className="w-fit"
            onClick={() => setConfirm(false)}
          />
          <Button
            variant="danger"
            size="sm"
            text="Delete"
            className="w-fit"
            loading={del.isPending}
            onClick={() =>
              del.mutate(run.id, {
                onSuccess: () => {
                  setConfirm(false);
                  toast.success(`${run.name} deleted`);
                  router.push("/ecl/runs");
                },
                onError: (e) => toast.error(e.message),
              })
            }
          />
        </div>
      </Modal>
    </>
  );
}

/** Run title, status, engine/date/currency chips, sign-off line, actions, 8 section tabs. */
export function RunHeader({
  run,
  tab,
  canDelete,
  canRerun,
  children,
}: {
  run: Run;
  tab: string;
  canDelete: boolean;
  canRerun: boolean;
  children: ReactNode;
}) {
  const signed = run.status === "signed-off";
  const chip =
    "rounded-md border border-border-subtle bg-bg-muted px-1.5 py-0.5 font-mono text-xs text-content-default";
  return (
    <PageShell
      breadcrumbs={[
        { name: "Expected Credit Loss", href: "/ecl" },
        { name: "Runs", href: "/ecl/runs" },
        { name: run.name },
      ]}
      title={
        <span className="flex flex-wrap items-center gap-2">
          {run.name}
          <RunStatusBadge status={run.status} />
        </span>
      }
      description={
        <span className="flex flex-wrap items-center gap-2">
          <span className={chip}>{run.engine}</span>
          <span className={chip}>{date(run.reportingDate)}</span>
          <span className={chip}>{run.currency}</span>
          <span>
            {signed && run.signedOffAt
              ? `Signed off by ${run.reviewer} · ${date(run.signedOffAt)} ${run.signedOffAt.slice(11, 16)}`
              : `Created by ${run.createdBy}`}
          </span>
        </span>
      }
      actions={
        <div className="flex items-center gap-2">
          {signed && <BundleButton run={run} />}
          {isComputed(run) && (
            <Link
              href={`/ecl/compare?b=${run.id}`}
              className={cn(
                buttonVariants({ variant: "primary", size: "sm" }),
                "flex items-center rounded-lg border",
              )}
            >
              Compare with...
            </Link>
          )}
          <RunActions
            run={run}
            canDelete={canDelete}
            canRerun={canRerun && isComputed(run)}
          />
        </div>
      }
      tabs={RUN_TABS.map(([t, l]) => ({
        name:
          t === "exceptions" && run.exceptions ? `${l} ${run.exceptions}` : l,
        href: `/ecl/runs/${run.id}/${t}`,
      }))}
      activeTab={`/ecl/runs/${run.id}/${tab}`}
    >
      {children}
    </PageShell>
  );
}
