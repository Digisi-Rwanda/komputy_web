"use client";

import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { useState, type ReactNode } from "react";

export interface ModalOpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Controlled/uncontrolled open state shared by every modal in this folder. */
export function useModalOpen({ open, defaultOpen = false, onOpenChange }: ModalOpenProps) {
  const [inner, setInner] = useState(defaultOpen);
  const value = open ?? inner;
  const set = (v: boolean) => {
    if (open === undefined) setInner(v);
    onOpenChange?.(v);
  };
  return [value, set] as const;
}

export function ModalShell({ className, children, ...openProps }: ModalOpenProps & { className?: string; children: ReactNode }) {
  const [open, setOpen] = useModalOpen(openProps);
  return (
    <Modal
      showModal={open}
      setShowModal={(v) => setOpen(typeof v === "function" ? v(open) : v)}
      className={cn("max-w-md", className)}
    >
      {children}
    </Modal>
  );
}

/** Panel styling for rendering modal content inline (docs, previews, settings pages). */
export function ModalPanel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("w-full max-w-md overflow-hidden rounded-[24px] bg-bg-default shadow-overlay ring-1 ring-navy-900/[0.06]", className)}>
      {children}
    </div>
  );
}

export function ModalHeader({ title, description, className }: { title: ReactNode; description?: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5 border-b border-border-subtle px-4 py-4 sm:px-6", className)}>
      <h3 className="text-lg font-medium text-content-emphasis">{title}</h3>
      {description && <div className="text-sm text-content-subtle">{description}</div>}
    </div>
  );
}

export function ModalFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex items-center justify-end gap-2 border-t border-border-subtle bg-bg-muted px-4 py-4 sm:px-6", className)}>
      {children}
    </div>
  );
}
