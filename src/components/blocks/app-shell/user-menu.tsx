"use client";

import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import * as Popover from "@radix-ui/react-popover";
import { forwardRef, useState, type ComponentType } from "react";
import { NavLink, focusRing, type RenderLink } from "./shared";

export type UserMenuItem = {
  name: string;
  icon?: ComponentType<{ className?: string }>;
  /** Renders a link when set, otherwise a button. */
  href?: string;
  onSelect?: () => void;
  /** Starts a new section above this item. */
  separator?: boolean;
  destructive?: boolean;
};

export interface UserMenuProps {
  user: { name: string; email: string; imageUrl?: string };
  items: UserMenuItem[];
  renderLink?: RenderLink;
  /** Show name/email next to the avatar in the trigger. */
  showDetails?: boolean;
  align?: "start" | "end";
  side?: "top" | "bottom" | "right";
  className?: string;
}

export const UserMenu = forwardRef<HTMLButtonElement, UserMenuProps>(
  (
    { user, items, renderLink, showDetails, align = "end", side = "bottom", className },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const itemClass = (destructive?: boolean) =>
      cn(
        "flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors hover:bg-bg-subtle",
        destructive ? "text-content-error" : "text-content-default",
        focusRing,
      );

    return (
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          ref={ref}
          aria-label={showDetails ? undefined : "Account menu"}
          className={cn(
            "flex min-w-0 items-center gap-2.5 rounded-full transition-opacity",
            showDetails
              ? "hover:bg-bg-subtle data-[state=open]:bg-bg-subtle w-full rounded-xl p-1.5"
              : "hover:opacity-80",
            focusRing,
            className,
          )}
        >
          <Avatar
            identifier={user.email}
            imageUrl={user.imageUrl}
            className="size-7"
          />
          {showDetails && (
            <span className="min-w-0 flex-1 text-left">
              <span className="text-content-emphasis block truncate text-sm font-medium leading-5">
                {user.name}
              </span>
              <span className="text-content-subtle block truncate text-xs">
                {user.email}
              </span>
            </span>
          )}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align={align}
            side={side}
            sideOffset={6}
            className="bg-bg-default data-[state=open]:animate-slide-down-fade z-50 w-60 rounded-2xl p-1.5 shadow-pop ring-1 ring-navy-900/[0.06] outline-none motion-reduce:animate-none"
          >
            <div className="px-2 pb-2 pt-1">
              <p className="text-content-emphasis truncate text-sm font-medium">
                {user.name}
              </p>
              <p className="text-content-subtle truncate text-xs">{user.email}</p>
            </div>
            <div className="bg-border-subtle -mx-1.5 mb-1.5 h-px" />
            {items.map((item) => {
              const Icon = item.icon;
              const inner = (
                <>
                  {Icon && <Icon className="text-content-subtle size-4 shrink-0" />}
                  {item.name}
                </>
              );
              const select = () => {
                item.onSelect?.();
                setOpen(false);
              };
              return (
                <div key={item.name}>
                  {item.separator && (
                    <div className="bg-border-subtle -mx-1.5 my-1.5 h-px" />
                  )}
                  {item.href ? (
                    <NavLink
                      href={item.href}
                      renderLink={renderLink}
                      onClick={select}
                      className={itemClass(item.destructive)}
                    >
                      {inner}
                    </NavLink>
                  ) : (
                    <button
                      type="button"
                      onClick={select}
                      className={itemClass(item.destructive)}
                    >
                      {inner}
                    </button>
                  )}
                </div>
              );
            })}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  },
);
UserMenu.displayName = "UserMenu";
