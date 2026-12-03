"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useId, useState, type ReactNode } from "react";
import { ModalFooter, ModalHeader, ModalShell, useModalOpen, type ModalOpenProps } from "./modal-shell";

export interface DeleteConfirmationContentProps {
  title: ReactNode;
  description?: ReactNode;
  /** Preview of what will be deleted (e.g. an avatar + name row). */
  preview?: ReactNode;
  /** Text the user must type exactly to enable the delete button. */
  confirmationText: string;
  confirmText?: string;
  onConfirm: () => Promise<void> | void;
  onCancel?: () => void;
}

export function DeleteConfirmationContent({
  title,
  description,
  preview,
  confirmationText,
  confirmText = "Delete",
  onConfirm,
  onCancel,
}: DeleteConfirmationContentProps) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed === confirmationText;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!matches) return;
        setError(null);
        setLoading(true);
        try {
          await onConfirm();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Couldn't delete. Please try again.");
        } finally {
          setLoading(false);
        }
      }}
    >
      <ModalHeader title={title} description={description} />
      <div className="flex flex-col gap-4 bg-bg-muted px-4 py-6 sm:px-6">
        {preview && (
          <div className="rounded-2xl bg-bg-muted px-4 py-3 ring-1 ring-inset ring-navy-900/[0.06]">{preview}</div>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="text-sm text-content-default">
            To verify, type <span className="select-all font-semibold text-content-emphasis">{confirmationText}</span> below
          </label>
          <Input
            id={id}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            disabled={loading}
            autoFocus
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-content-error">
            {error}
          </p>
        )}
      </div>
      <ModalFooter>
        <Button type="button" variant="secondary" className="h-8 w-fit px-3" text="Cancel" disabled={loading} onClick={() => onCancel?.()} />
        <Button type="submit" variant="danger" className="h-8 w-fit px-3" text={confirmText} loading={loading} disabled={!matches} />
      </ModalFooter>
    </form>
  );
}

export type DeleteConfirmationModalProps = ModalOpenProps & DeleteConfirmationContentProps;

/** Destructive dialog gated on typing a confirmation phrase. Closes after `onConfirm` resolves. */
export function DeleteConfirmationModal({ open, defaultOpen, onOpenChange, onConfirm, onCancel, ...props }: DeleteConfirmationModalProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange });
  return (
    <ModalShell open={isOpen} onOpenChange={setOpen}>
      <DeleteConfirmationContent
        {...props}
        onCancel={() => {
          onCancel?.();
          setOpen(false);
        }}
        onConfirm={async () => {
          await onConfirm();
          setOpen(false);
        }}
      />
    </ModalShell>
  );
}
