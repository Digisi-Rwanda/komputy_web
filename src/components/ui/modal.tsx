"use client";

import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { ComponentProps, Dispatch, SetStateAction } from "react";
import { Drawer } from "vaul";
import { useMediaQuery } from "@/hooks/use-media-query";

export function Modal({
  children,
  className,
  showModal,
  setShowModal,
  onClose,
  desktopOnly,
  preventDefaultClose,
  drawerRootProps,
  title = "Dialog",
  description,
  showTitle,
  open,
  onOpenChange,
}: {
  /** Render `title` as a visible header instead of only for screen readers. */
  showTitle?: boolean;
  /** Alias for `showModal`. */
  open?: boolean;
  /** Alias for `setShowModal`. */
  onOpenChange?: (open: boolean) => void;
  /** Accessible title announced by screen readers (visually hidden). */
  title?: string;
  /** Accessible description (visually hidden). */
  description?: string;
  children: React.ReactNode;
  className?: string;
  showModal?: boolean;
  setShowModal?: Dispatch<SetStateAction<boolean>>;
  onClose?: () => void;
  desktopOnly?: boolean;
  preventDefaultClose?: boolean;
  drawerRootProps?: ComponentProps<typeof Drawer.Root>;
}) {
  const closeModal = ({ dragged }: { dragged?: boolean } = {}) => {
    if (preventDefaultClose && !dragged) {
      return;
    }
    // fire onClose event if provided
    onClose && onClose();

    setShowModal?.(false);
    onOpenChange?.(false);
  };
  const { isMobile } = useMediaQuery();

  if (isMobile && !desktopOnly) {
    return (
      <Drawer.Root
        open={showModal ?? open ?? true}
        onOpenChange={(open) => {
          if (!open) {
            closeModal({ dragged: true });
          }
        }}
        {...drawerRootProps}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="bg-scrim/40 fixed inset-0 z-50 backdrop-blur-[2px]" />
          <Drawer.Content
            onPointerDownOutside={(e) => {
              // Prevent dismissal when clicking inside a toast
              if (
                e.target instanceof Element &&
                e.target.closest("[data-sonner-toast]")
              ) {
                e.preventDefault();
              }
            }}
            className={cn(
              "fixed bottom-0 left-0 right-0 z-50 flex flex-col",
              "border-border-subtle bg-bg-default rounded-t-3xl border-t shadow-overlay",
              className,
              "max-w-none",
            )}
          >
            <div className="scrollbar-hide flex-1 overflow-y-auto rounded-t-3xl bg-inherit">
              <VisuallyHidden.Root>
                <Drawer.Title>{title}</Drawer.Title>
                {description && (
                  <Drawer.Description>{description}</Drawer.Description>
                )}
              </VisuallyHidden.Root>
              <DrawerIsland />
          {showTitle && (
            <div className="border-border-subtle border-b px-5 py-4">
              <h3 className="text-content-emphasis text-lg font-semibold">{title}</h3>
            </div>
          )}
              {children}
            </div>
          </Drawer.Content>
          <Drawer.Overlay />
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog.Root
      open={showModal ?? open ?? true}
      onOpenChange={(open) => {
        if (!open) {
          closeModal();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          // for detecting when there's an active opened modal
          id="modal-backdrop"
          className="animate-fade-in motion-reduce:animate-none bg-scrim/40 fixed inset-0 z-40 backdrop-blur-[2px]"
        />
        <Dialog.Content
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => {
            // Prevent dismissal when clicking inside a toast
            if (
              e.target instanceof Element &&
              e.target.closest("[data-sonner-toast]")
            ) {
              e.preventDefault();
            }
          }}
          className={cn(
            "fixed inset-0 z-40 m-auto h-fit w-full max-w-md",
            "bg-bg-default p-0 ring-1 ring-navy-900/5 shadow-overlay sm:rounded-3xl",
            "scrollbar-hide animate-scale-in overflow-y-auto",
            className,
          )}
        >
          <VisuallyHidden.Root>
            <Dialog.Title>{title}</Dialog.Title>
            {description && (
              <Dialog.Description>{description}</Dialog.Description>
            )}
          </VisuallyHidden.Root>
          {showTitle && (
            <div className="border-border-subtle border-b px-5 py-4">
              <h3 className="text-content-emphasis text-lg font-semibold">{title}</h3>
            </div>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DrawerIsland() {
  return (
    <div className="sticky top-0 z-20 flex items-center justify-center rounded-t-3xl bg-inherit">
      <div className="my-3 h-1 w-12 rounded-full bg-border-default" />
    </div>
  );
}
