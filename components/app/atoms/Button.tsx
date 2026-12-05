"use client";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";
import { Tooltip } from "./Tooltip";

const V = {
  primary: "bg-blue text-white border-blue hover:bg-blue-hover hover:border-blue-hover",
  secondary: "bg-white text-ink border-line-2 hover:border-ink",
  ghost: "border-transparent text-ink hover:bg-fill",
  danger: "bg-white text-bad border-line-2 hover:border-bad",
  icon: "bg-white text-ink border-line-2 hover:border-ink size-8 px-0 justify-center",
};
export type ButtonVariant = keyof typeof V;

type Props = {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  loading?: boolean;
  /** When set the button is disabled and this text shows in a tooltip. */
  disabledReason?: React.ReactNode;
  href?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant = "secondary", size = "md", loading, disabledReason, href, className, children, disabled, type = "button", ...rest }: Props) {
  const cls = cn(
    "inline-flex shrink-0 items-center gap-2 border font-mono uppercase tracking-[0.04em] whitespace-nowrap transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
    size === "sm" ? "h-7 px-2.5 text-[0.68rem]" : "h-9 px-3.5 text-[0.75rem]",
    V[variant],
    (disabled || !!disabledReason) && "cursor-not-allowed border-line bg-fill text-subtle hover:border-line hover:bg-fill",
    className,
  );
  const body = (
    <>
      {loading && <Spinner />}
      {children}
    </>
  );
  if (href && !disabled && !disabledReason) return <Link href={href} className={cls}>{body}</Link>;
  const btn = (
    <button type={type} disabled={disabled || loading || !!disabledReason} aria-busy={loading || undefined} className={cls} {...rest}>
      {body}
    </button>
  );
  // Disabled buttons get no pointer events, so the tooltip hangs off a focusable wrapper.
  return disabledReason ? (
    <Tooltip content={disabledReason}>
      <span tabIndex={0} className="inline-flex outline-blue focus-visible:outline-2">{btn}</span>
    </Tooltip>
  ) : (
    btn
  );
}
