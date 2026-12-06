import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "dark" | "light" | "outline-light" | "coral";
const base =
  "group/btn relative isolate inline-flex h-12 shrink-0 items-center justify-center gap-2.5 overflow-hidden border px-6 font-mono text-tag uppercase whitespace-nowrap transition-colors duration-300 ease-out-expo " +
  // bottom-up fill wipe (Brik button)
  "before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-300 before:ease-out-expo hover:before:scale-y-100 focus-visible:before:scale-y-100 " +
  "disabled:pointer-events-none disabled:opacity-40 motion-reduce:before:transition-none";
const variants: Record<Variant, string> = {
  primary: "border-blue bg-blue text-on-brand before:bg-ink hover:border-ink hover:text-on-ink",
  outline: "border-ink bg-transparent text-ink before:bg-coral-ink hover:border-coral-ink hover:text-white",
  dark: "border-ink bg-ink text-on-ink before:bg-blue hover:border-blue hover:text-on-brand",
  light: "border-paper bg-paper text-ink before:bg-ink hover:border-ink hover:text-on-ink",
  "outline-light": "border-on-brand/80 bg-transparent text-on-brand before:bg-coral-ink hover:border-coral-ink hover:text-white",
  coral: "border-coral-ink bg-coral-ink text-white before:bg-ink hover:border-ink hover:text-on-ink",
};

/** Arrow that slides out to the right and re-enters from the left on hover. */
export function ArrowSlide({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-4 overflow-hidden", className)} aria-hidden>
      <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-full group-hover/link:translate-x-full" strokeWidth={1.75} />
      <ArrowRight className="absolute size-4 -translate-x-full transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0 group-hover/link:translate-x-0" strokeWidth={1.75} />
    </span>
  );
}

type Common = { variant?: Variant; arrow?: boolean; className?: string; children: ReactNode };
export function Button({ variant = "primary", arrow, className, children, ...rest }: Common & ComponentProps<"button">) {
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      {children}
      {arrow && <ArrowSlide />}
    </button>
  );
}
export function ButtonLink({ variant = "primary", arrow, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, variants[variant], className)} {...rest}>
      {children}
      {arrow && <ArrowSlide />}
    </Link>
  );
}

/** Text link in mono caps with sliding arrow, e.g. "READ ABOUT SECURITY →". */
export function ArrowLink({ className, children, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("group/link inline-flex items-center gap-2 font-mono text-tag uppercase text-blue underline-offset-4 transition-colors hover:text-coral-ink hover:underline", className)}
      {...rest}
    >
      {children}
      <ArrowSlide />
    </Link>
  );
}
