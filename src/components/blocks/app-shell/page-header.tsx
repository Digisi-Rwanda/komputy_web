import { cn } from "@/lib/utils";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { NavLink, focusRing, type RenderLink } from "./shared";

export type Breadcrumb = { name: string; href?: string };

export interface PageHeaderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons aligned right; wrap below the title on narrow screens. */
  actions?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  /** Renders a back arrow before the title. */
  backHref?: string;
  /** Name of the back target, for the label ("Back to Register"). */
  backLabel?: string;
  /** Leading slot before the title, e.g. the mobile nav trigger. */
  leading?: ReactNode;
  renderLink?: RenderLink;
}

export const PageHeader = forwardRef<HTMLDivElement, PageHeaderProps>(
  (
    {
      title,
      description,
      actions,
      breadcrumbs,
      backHref,
      backLabel,
      leading,
      renderLink,
      className,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb">
          <ol className="text-content-subtle flex flex-wrap items-center gap-1 text-sm">
            {breadcrumbs.map((b, i) => (
              <li key={i} className={cn("flex items-center gap-1", i < breadcrumbs.length - 2 && "max-sm:hidden")}>
                {i > 0 && <ChevronRight aria-hidden className="size-3.5" />}
                {b.href ? (
                  <NavLink
                    href={b.href}
                    renderLink={renderLink}
                    className={cn("hover:text-content-emphasis rounded transition-colors", focusRing)}
                  >
                    {b.name}
                  </NavLink>
                ) : (
                  <span aria-current="page" className="text-content-default">
                    {b.name}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          {leading}
          {backHref && (
            <NavLink
              href={backHref}
              renderLink={renderLink}
              aria-label={backLabel ? `Back to ${backLabel}` : "Back"}
              title={backLabel ? `Back to ${backLabel}` : "Back"}
              className={cn(
                "group/back bg-bg-default text-content-default hover:text-content-emphasis hover:shadow-card-hover flex size-9 shrink-0 items-center justify-center rounded-full shadow-card ring-1 ring-navy-900/10 transition-[box-shadow,color] duration-150",
                focusRing,
              )}
            >
              <ArrowLeft className="size-[18px] transition-transform duration-150 motion-safe:group-hover/back:-translate-x-0.5" />
            </NavLink>
          )}
          <h1 className="font-display text-content-emphasis min-w-0 truncate text-[clamp(1.4rem,1.15rem+0.7vw,1.8rem)] font-medium leading-tight tracking-[-0.015em]">
            {title}
          </h1>
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      {description && (
        <p className="text-content-subtle max-w-2xl text-[15px] leading-relaxed">{description}</p>
      )}
    </div>
  ),
);
PageHeader.displayName = "PageHeader";
