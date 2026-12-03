"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plus } from "@/components/icons/nucleo/plus";
import { Trash } from "@/components/icons/nucleo/trash";
import { useId, useState, type ReactNode } from "react";
import { ModalFooter, ModalHeader, ModalShell, useModalOpen, type ModalOpenProps } from "./modal-shell";

export type Invite = { email: string; role: string };

export interface InviteMembersContentProps {
  title?: ReactNode;
  description?: ReactNode;
  roles?: { value: string; label: string }[];
  maxInvites?: number;
  /** Throw an Error to show its message. */
  onSubmit: (invites: Invite[]) => Promise<void> | void;
  onCancel?: () => void;
}

const DEFAULT_ROLES = [
  { value: "member", label: "Member" },
  { value: "admin", label: "Admin" },
];

const fieldClass =
  "h-9 rounded-xl border border-transparent bg-bg-muted ring-1 ring-inset ring-navy-900/[0.07] text-sm text-content-emphasis outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-content-muted focus:border-border-emphasis focus:ring-4 focus:ring-border-subtle/60";

export function InviteMembersContent({
  title = "Invite teammates",
  description = "Invitations are valid for 14 days.",
  roles = DEFAULT_ROLES,
  maxInvites = 10,
  onSubmit,
  onCancel,
}: InviteMembersContentProps) {
  const id = useId();
  const [invites, setInvites] = useState<Invite[]>([{ email: "", role: roles[0].value }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = (i: number, patch: Partial<Invite>) => setInvites((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const filled = invites.filter((x) => x.email.trim());

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
          await onSubmit(filled.map((x) => ({ ...x, email: x.email.trim() })));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Couldn't send invites. Please try again.");
        } finally {
          setLoading(false);
        }
      }}
    >
      <ModalHeader title={title} description={description} />
      <fieldset disabled={loading} className="flex flex-col gap-3 px-4 py-6 sm:px-6">
        <legend className="sr-only">Invites</legend>
        {invites.map((inv, i) => (
          <div key={i} className="flex animate-fade-in items-center gap-2">
            <label htmlFor={`${id}-${i}`} className="sr-only">
              Email {i + 1}
            </label>
            <input
              id={`${id}-${i}`}
              type="email"
              placeholder="teammate@example.com"
              autoComplete="off"
              value={inv.email}
              onChange={(e) => update(i, { email: e.target.value })}
              autoFocus={i === invites.length - 1 && i > 0}
              className={cn(fieldClass, "min-w-0 flex-1 px-3")}
            />
            <select
              aria-label={`Role for email ${i + 1}`}
              value={inv.role}
              onChange={(e) => update(i, { role: e.target.value })}
              className={cn(fieldClass, "w-28 shrink-0 pl-3 pr-8")}
            >
              {roles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            {invites.length > 1 && (
              <button
                type="button"
                aria-label={`Remove email ${i + 1}`}
                onClick={() => setInvites((xs) => xs.filter((_, j) => j !== i))}
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-content-subtle outline-none transition-colors hover:bg-bg-subtle hover:text-content-error focus-visible:ring-2 focus-visible:ring-border-emphasis"
              >
                <Trash className="size-4" />
              </button>
            )}
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          className="h-8 w-fit px-3"
          icon={<Plus className="size-3.5" />}
          text={invites.length >= maxInvites ? `Up to ${maxInvites} at a time` : "Add email"}
          disabled={invites.length >= maxInvites}
          onClick={() => setInvites((xs) => [...xs, { email: "", role: roles[0].value }])}
        />
        {error && (
          <p role="alert" className="text-sm text-content-error">
            {error}
          </p>
        )}
      </fieldset>
      <ModalFooter>
        <Button type="button" variant="secondary" className="h-8 w-fit px-3" text="Cancel" disabled={loading} onClick={() => onCancel?.()} />
        <Button
          type="submit"
          className="h-8 w-fit px-3"
          text={filled.length > 1 ? `Send ${filled.length} invites` : "Send invite"}
          loading={loading}
          disabled={!filled.length}
        />
      </ModalFooter>
    </form>
  );
}

export type InviteMembersModalProps = ModalOpenProps & InviteMembersContentProps;

export function InviteMembersModal({ open, defaultOpen, onOpenChange, onSubmit, onCancel, ...props }: InviteMembersModalProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange });
  return (
    <ModalShell open={isOpen} onOpenChange={setOpen}>
      <InviteMembersContent
        {...props}
        onCancel={() => {
          onCancel?.();
          setOpen(false);
        }}
        onSubmit={async (x) => {
          await onSubmit(x);
          setOpen(false);
        }}
      />
    </ModalShell>
  );
}
