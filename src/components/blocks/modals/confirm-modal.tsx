"use client";

import { Button } from "@/components/ui/button";
import { useState, type ReactNode } from "react";
import { ModalFooter, ModalHeader, ModalShell, useModalOpen, type ModalOpenProps } from "./modal-shell";

export interface ConfirmContentProps {
  title: ReactNode;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "primary" | "danger";
  /** May return a promise; the button shows a spinner until it settles. Throw to keep the modal open. */
  onConfirm: () => Promise<void> | void;
  onCancel?: () => void;
  /** Extra body content under the description. */
  children?: ReactNode;
}

export function ConfirmContent({
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  onConfirm,
  onCancel,
  children,
}: ConfirmContentProps) {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <ModalHeader title={title} />
      <div className="space-y-4 px-4 py-6 text-sm text-content-default sm:px-6">
        {description && <div>{description}</div>}
        {children}
      </div>
      <ModalFooter>
        <Button variant="secondary" className="h-8 w-fit px-3" text={cancelText} disabled={loading} onClick={() => onCancel?.()} />
        <Button
          variant={variant}
          className="h-8 w-fit px-3"
          text={confirmText}
          loading={loading}
          autoFocus
          onClick={async () => {
            setLoading(true);
            try {
              await onConfirm();
            } finally {
              setLoading(false);
            }
          }}
        />
      </ModalFooter>
    </>
  );
}

export type ConfirmModalProps = ModalOpenProps & ConfirmContentProps;

/** Generic "are you sure?" dialog. Closes after `onConfirm` resolves. */
export function ConfirmModal({ open, defaultOpen, onOpenChange, onConfirm, onCancel, ...props }: ConfirmModalProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange });
  return (
    <ModalShell open={isOpen} onOpenChange={setOpen}>
      <ConfirmContent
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

