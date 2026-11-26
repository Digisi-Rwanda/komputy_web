"use client";

import { Button } from "@/components/ui/button";
import { useState, type ReactNode } from "react";
import { ModalFooter, ModalHeader, ModalShell, useModalOpen, type ModalOpenProps } from "./modal-shell";

export interface FormModalContentProps {
  title: ReactNode;
  description?: ReactNode;
  /** Form fields. Inputs need `name` attributes; values arrive as `FormData`. */
  children: ReactNode;
  submitText?: string;
  cancelText?: string;
  /** Throw an Error to show its message and keep the form open. */
  onSubmit: (data: FormData) => Promise<void> | void;
  onCancel?: () => void;
  /** Disable submit, e.g. until required fields are valid. */
  submitDisabled?: boolean;
}

export function FormModalContent({
  title,
  description,
  children,
  submitText = "Save",
  cancelText = "Cancel",
  onSubmit,
  onCancel,
  submitDisabled,
}: FormModalContentProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
          await onSubmit(new FormData(e.currentTarget));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        } finally {
          setLoading(false);
        }
      }}
    >
      <ModalHeader title={title} description={description} />
      <fieldset disabled={loading} className="flex flex-col gap-5 px-4 py-6 sm:px-6">
        {children}
        {error && (
          <p role="alert" className="text-sm text-content-error">
            {error}
          </p>
        )}
      </fieldset>
      <ModalFooter>
        <Button type="button" variant="secondary" className="h-8 w-fit px-3" text={cancelText} disabled={loading} onClick={() => onCancel?.()} />
        <Button type="submit" className="h-8 w-fit px-3" text={submitText} loading={loading} disabled={submitDisabled} />
      </ModalFooter>
    </form>
  );
}

export type FormModalProps = ModalOpenProps & FormModalContentProps;

/** Modal wrapping a form with header, error line and Cancel/Save footer. Closes after `onSubmit` resolves. */
export function FormModal({ open, defaultOpen, onOpenChange, onSubmit, onCancel, ...props }: FormModalProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange });
  return (
    <ModalShell open={isOpen} onOpenChange={setOpen}>
      <FormModalContent
        {...props}
        onCancel={() => {
          onCancel?.();
          setOpen(false);
        }}
        onSubmit={async (d) => {
          await onSubmit(d);
          setOpen(false);
        }}
      />
    </ModalShell>
  );
}
