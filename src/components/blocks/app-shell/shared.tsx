"use client";

import {
  forwardRef,
  useCallback,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";

/** Props handed to `renderLink`, so callers can plug in their router's link (e.g. Next `Link`). */
export type RenderLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  "aria-current"?: "page";
  "aria-label"?: string;
  title?: string;
};
export type RenderLink = (props: RenderLinkProps) => ReactNode;

/** Renders `<a>` unless `renderLink` is given. */
export const NavLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    renderLink?: RenderLink;
  }
>(({ renderLink, href, className, children, ...rest }, ref) =>
  renderLink ? (
    <>{renderLink({ href, className, children, ...(rest as object) })}</>
  ) : (
    <a ref={ref} href={href} className={className} {...rest}>
      {children}
    </a>
  ),
);
NavLink.displayName = "NavLink";

/** Controlled/uncontrolled state pair. */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (v: T) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const set = useCallback(
    (v: T) => {
      if (value === undefined) setInner(v);
      onChange?.(v);
    },
    [value, onChange],
  );
  return [current, set] as const;
}

export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis";
