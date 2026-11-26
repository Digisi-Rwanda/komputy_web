import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/** "US" -> 🇺🇸 via regional indicator symbols. Returns "" for invalid codes. */
export function countryCodeToEmoji(code: string) {
  if (!/^[a-z]{2}$/i.test(code)) return "";
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));
}

export interface CountryFlagProps extends HTMLAttributes<HTMLSpanElement> {
  /** ISO 3166-1 alpha-2, e.g. "DE". */
  countryCode: string;
  /** Accessible name; defaults to the localized country name. */
  label?: string;
}

/**
 * Emoji flag: no network requests. Windows has no flag glyphs and renders the two letters instead.
 * shortcut: emoji flags, swap for bundled SVG flags if Windows fidelity matters.
 */
export function CountryFlag({ countryCode, label, className, ...props }: CountryFlagProps) {
  let name = label;
  try {
    name ??= new Intl.DisplayNames(["en"], { type: "region" }).of(countryCode.toUpperCase());
  } catch {}
  return (
    <span
      role="img"
      aria-label={name ?? countryCode}
      title={name}
      className={cn("inline-block shrink-0 text-base leading-none", className)}
      {...props}
    >
      {countryCodeToEmoji(countryCode) || countryCode.toUpperCase()}
    </span>
  );
}
