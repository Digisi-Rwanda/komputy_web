import { cn } from "@/lib/utils";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export interface SettingsSectionProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Footer row: helper text on the left, actions (Save) on the right. */
  footer?: ReactNode;
  footerActions?: ReactNode;
  variant?: "default" | "danger";
}

/** Bordered card holding a group of settings, with an optional save footer. */
export const SettingsSection = forwardRef<HTMLElement, SettingsSectionProps>(
  (
    {
      title,
      description,
      footer,
      footerActions,
      variant = "default",
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const danger = variant === "danger";
    return (
      <section
        ref={ref}
        className={cn(
          "bg-bg-default overflow-hidden rounded-[20px] shadow-card ring-1 ring-navy-900/5",
          danger ? "border-red-500/40" : "border-border-subtle",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col gap-1 px-5 pt-5 sm:px-6">
          <h2
            className={cn(
              "text-base font-semibold",
              danger ? "text-content-error" : "text-content-emphasis",
            )}
          >
            {title}
          </h2>
          {description && (
            <p className="text-content-subtle text-sm">{description}</p>
          )}
        </div>
        <div className="divide-border-subtle flex flex-col divide-y px-5 py-2 sm:px-6">
          {children}
        </div>
        {(footer || footerActions) && (
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 sm:px-6",
              danger ? "border-red-500/30 bg-bg-error/50" : "border-border-subtle bg-bg-muted",
            )}
          >
            <div className="text-content-subtle text-sm">{footer}</div>
            <div className="ml-auto flex items-center gap-2">{footerActions}</div>
          </div>
        )}
      </section>
    );
  },
);
SettingsSection.displayName = "SettingsSection";

export interface SettingsRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** id of the control, so the title becomes its `<label>`. */
  htmlFor?: string;
}

/** Label + description on the left, control on the right (stacks on mobile). */
export const SettingsRow = forwardRef<HTMLDivElement, SettingsRowProps>(
  ({ title, description, htmlFor, className, children, ...props }, ref) => {
    const Title = htmlFor ? "label" : "p";
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8",
          className,
        )}
        {...props}
      >
        <div className="min-w-0 sm:max-w-sm">
          <Title htmlFor={htmlFor} className="text-content-emphasis text-sm font-medium">
            {title}
          </Title>
          {description && (
            <p className="text-content-subtle mt-0.5 text-sm">{description}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center sm:w-72 sm:justify-end">{children}</div>
      </div>
    );
  },
);
SettingsRow.displayName = "SettingsRow";

export interface SettingsLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Sub-navigation, e.g. a vertical link list or `<PageNavTabs />`. */
  nav?: ReactNode;
}

/** Two-column settings page: nav on the left (top on mobile), sections stacked on the right. */
export const SettingsLayout = forwardRef<HTMLDivElement, SettingsLayoutProps>(
  ({ nav, className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("grid gap-6 lg:grid-cols-[12rem_1fr] lg:gap-10", className)}
      {...props}
    >
      {nav && <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">{nav}</div>}
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </div>
  ),
);
SettingsLayout.displayName = "SettingsLayout";
