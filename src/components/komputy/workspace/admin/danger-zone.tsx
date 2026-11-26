"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Download } from "lucide-react";
import { Banner } from "@/components/blocks/dashboard/banner";
import {
  SettingsRow,
  SettingsSection,
} from "@/components/blocks/dashboard/settings-section";
import { ModalFooter, ModalHeader, ModalShell } from "@/components/blocks/modals/modal-shell";
import { DeleteConfirmationModal } from "@/components/blocks/modals/delete-confirmation-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StepUpModal } from "@/components/komputy/shared/step-up-modal";
import { useSession } from "@/lib/auth/session";
import { useStepUp } from "@/lib/auth/auth";
import { date } from "@/lib/format";
import { useCloseWorkspace, useCurrentWorkspace, useTransferOwnership } from "@/lib/workspace/workspace";

/** CA9: transfer ownership (admins only, password step up) and close workspace (type the name, 30 day grace). */
export function DangerZone() {
  const { members, workspace } = useSession();
  const admins = members.filter(
    (m) => m.workspaceRole === "admin" && m.status === "active",
  );
  const [to, setTo] = useState(admins[0]?.id ?? "");
  const [pw, setPw] = useState("");
  const [openT, setOpenT] = useState(false);
  const [openC, setOpenC] = useState(false);
  const [stepFor, setStepFor] = useState<null | boolean>(null);
  const cw = useCurrentWorkspace();
  const closingOn = cw.data?.purgeOn ? date(cw.data.purgeOn) : null;
  const stepUp = useStepUp();
  const transfer = useTransferOwnership();
  const close = useCloseWorkspace();
  const fail = (e: Error) => toast.error(e.message);
  const doClose = (token: string) => close.mutate(
    { close: stepFor!, confirmName: stepFor ? workspace.name : undefined, token },
    { onSuccess: (r) => toast.success(stepFor ? `Workspace scheduled to close on ${date(r.purgeOn)}` : "Closure cancelled"), onError: fail },
  );
  const target = admins.find((a) => a.id === to);

  return (
    <div className="flex flex-col gap-6">
      {closingOn && (
        <Banner
          variant="error"
          title={`Workspace closing on ${closingOn}.`}
          description="Members keep view only access until then."
          action={
            <Button
              variant="secondary"
              className="h-8 w-fit"
              text="Cancel closure"
              onClick={() => setStepFor(false)}
            />
          }
        />
      )}
      <SettingsSection
        variant="danger"
        title="Transfer ownership"
        description="The new owner gets full control, including closing the workspace."
        footerActions={
          admins.length > 0 && (
            <Button
              variant="secondary"
              className="h-8 w-fit"
              text="Transfer ownership"
              onClick={() => setOpenT(true)}
            />
          )
        }
      >
        {admins.length === 0 ? (
          <p className="text-content-subtle py-4 text-sm">
            Make someone an administrator first (Members).
          </p>
        ) : (
          <SettingsRow
            title="New owner"
            description="Administrators only"
            htmlFor="dz-owner"
          >
            <div className="w-full">
              <Select
                id="dz-owner"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              >
                {admins.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </div>
          </SettingsRow>
        )}
      </SettingsSection>
      <SettingsSection
        variant="danger"
        title="Close workspace"
        description="All runs, leases and files are deleted 30 days after closing. Export your data first."
        footer="You can cancel until the 30 days are up."
        footerActions={
          <>
            {/* shortcut: full export bundles need the engine connection; enable when it lands. */}
            <Button
              variant="secondary"
              className="h-8 w-fit"
              icon={<Download className="size-4" />}
              text="Export all data"
              disabledTooltip="Full data export arrives with the engine connection"
            />
            <Button
              variant="danger"
              className="h-8 w-fit"
              text="Close workspace"
              disabled={Boolean(closingOn)}
              onClick={() => setOpenC(true)}
            />
          </>
        }
      >
        <SettingsRow
          title="Workspace"
          description="Everything is deleted after 30 days."
        >
          <span className="text-content-emphasis text-sm font-medium">
            {workspace.name}
          </span>
        </SettingsRow>
      </SettingsSection>

      <ModalShell open={openT} onOpenChange={(v) => { setOpenT(v); if (!v) setPw(""); }}>
        <form onSubmit={(e) => { e.preventDefault(); stepUp.mutate({ password: pw }, { onError: fail, onSuccess: ({ token }) => transfer.mutate({ membershipId: to, token }, { onError: fail, onSuccess: () => { setOpenT(false); setPw(""); toast.success(`${target?.name} is now the owner`); } }) }); }}>
          <ModalHeader title={`Transfer ownership to ${target?.name ?? ""}?`} />
          <div className="text-content-default flex flex-col gap-4 px-4 py-6 text-sm sm:px-6">
            <ul className="flex flex-col gap-1.5">{["You'll become an administrator", `${target?.name.split(" ")[0] ?? "They"} will receive an email`, "This is recorded in the audit log"].map((t) => <li key={t} className="flex items-center gap-2"><Check className="text-brand-600 size-4" />{t}</li>)}</ul>
            <label className="text-content-emphasis flex flex-col gap-1.5 font-medium">Your password<Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => setOpenT(false)} />
            <Button type="submit" className="h-8 w-fit px-3" text="Transfer" disabled={!pw} loading={stepUp.isPending || transfer.isPending} />
          </ModalFooter>
        </form>
      </ModalShell>
      <DeleteConfirmationModal
        open={openC}
        onOpenChange={setOpenC}
        title="Close workspace?"
        description="Everything is deleted after 30 days. You can cancel until then."
        confirmationText={workspace.name}
        confirmText="Close workspace"
        preview={
          <p className="text-content-emphasis text-sm font-medium">
            {workspace.name}{" "}
            <span className="text-content-subtle font-normal">
              · {members.length} members
            </span>
          </p>
        }
        onConfirm={() => setStepFor(true)}
      />
      <StepUpModal open={stepFor !== null} onOpenChange={(v) => !v && setStepFor(null)} title={stepFor ? "Confirm closing the workspace" : "Confirm cancelling closure"} onToken={doClose} />
    </div>
  );
}
