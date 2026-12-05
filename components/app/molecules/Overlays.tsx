"use client";
import * as P from "@radix-ui/react-popover";
import * as D from "@radix-ui/react-dialog";
import * as M from "@radix-ui/react-dropdown-menu";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Floating } from "../atoms/Frame";
import { Button } from "../atoms/Button";

/** Hatched dim layer (not blur) behind modals, sheets and the palette. */
export const Overlay = () => <D.Overlay className="fixed inset-0 z-50 bg-frame/35 bg-[repeating-linear-gradient(135deg,rgb(11_12_14/0.1)_0_1px,transparent_1px_6px)] motion-safe:animate-fade-in" />;

export function Popover({ trigger, children, align = "start", className }: { trigger: React.ReactNode; children: React.ReactNode; align?: "start" | "center" | "end"; className?: string }) {
  return (
    <P.Root>
      <P.Trigger asChild>{trigger}</P.Trigger>
      <P.Portal>
        <P.Content align={align} sideOffset={6} className="z-[60] outline-none motion-safe:animate-pop-in">
          <Floating className={cn("p-3", className)}>{children}</Floating>
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}

export type MenuItem = { label: React.ReactNode; onSelect?: () => void; kbd?: string; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; danger?: boolean; disabled?: boolean } | "separator";

/** Dropdown menu with shortcut hints (P01 cell 14). */
export function Menu({ trigger, items, align = "end", className }: { trigger: React.ReactNode; items: MenuItem[]; align?: "start" | "end"; className?: string }) {
  return (
    <M.Root>
      <M.Trigger asChild>{trigger}</M.Trigger>
      <M.Portal>
        <M.Content align={align} sideOffset={6} className="z-[60] outline-none motion-safe:animate-pop-in">
          <Floating className={cn("min-w-48 py-1", className)}>
            {items.map((it, i) =>
              it === "separator" ? (
                <M.Separator key={i} className="my-1 h-px bg-line" />
              ) : (
                <M.Item key={i} disabled={it.disabled} onSelect={it.onSelect} className={cn("flex h-8 cursor-default items-center gap-2.5 px-3 font-ui text-[0.82rem] outline-none data-disabled:text-subtle data-highlighted:bg-wash", it.danger ? "text-bad" : "text-ink")}>
                  {it.icon && <it.icon strokeWidth={1.5} className="size-4" />}
                  <span className="flex-1">{it.label}</span>
                  {it.kbd && <span className="font-mono text-[0.65rem] text-subtle">{it.kbd}</span>}
                </M.Item>
              ),
            )}
          </Floating>
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}

type DialogBase = { open?: boolean; onOpenChange?: (o: boolean) => void; trigger?: React.ReactNode };

/** Centered modal shell (hatched overlay, hatch shadow). Title is required for a11y. */
export function Modal({ open, onOpenChange, trigger, title, description, children, width = 440, className }: DialogBase & { title: React.ReactNode; description?: React.ReactNode; children?: React.ReactNode; width?: number; className?: string }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <D.Trigger asChild>{trigger}</D.Trigger>}
      <D.Portal>
        <Overlay />
        <D.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] -translate-1/2 outline-none" style={{ maxWidth: width }}>
          <Floating className={cn("p-5 motion-safe:animate-pop-in", className)}>
            <D.Title className="font-ui text-base font-medium text-ink">{title}</D.Title>
            {description ? <D.Description className="mt-1.5 font-ui text-sm text-body">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
            {children}
          </Floating>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

/** "Sign off RUN-0142?" style confirm. */
export function ConfirmModal({ title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", danger, onConfirm, ...base }: DialogBase & { title: React.ReactNode; description?: React.ReactNode; confirmLabel?: string; cancelLabel?: string; danger?: boolean; onConfirm: () => void }) {
  return (
    <Modal {...base} title={title} description={description} width={400}>
      <div className="mt-5 flex justify-end gap-2">
        <D.Close asChild><Button>{cancelLabel}</Button></D.Close>
        <D.Close asChild><Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button></D.Close>
      </div>
    </Modal>
  );
}

/** Right-side sheet, slides in 240ms. */
export function Sheet({ title, description, children, footer, width = 480, ...base }: DialogBase & { title: React.ReactNode; description?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; width?: number }) {
  return (
    <D.Root open={base.open} onOpenChange={base.onOpenChange}>
      {base.trigger && <D.Trigger asChild>{base.trigger}</D.Trigger>}
      <D.Portal>
        <Overlay />
        <D.Content className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-line-2 bg-white outline-none motion-safe:animate-sheet-in" style={{ maxWidth: width }}>
          <header className="flex items-start gap-3 border-b border-line px-5 py-4">
            <div className="flex-1">
              <D.Title className="font-ui text-base font-medium text-ink">{title}</D.Title>
              <D.Description className={description ? "mt-1 font-ui text-sm text-body" : "sr-only"}>{description ?? title}</D.Description>
            </div>
            <D.Close aria-label="Close" className="grid size-8 place-items-center border border-line-2 hover:border-ink focus-visible:outline-2 focus-visible:outline-blue">
              <X strokeWidth={1.5} className="size-4" />
            </D.Close>
          </header>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
          {footer && <footer className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</footer>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

