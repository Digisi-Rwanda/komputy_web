"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

// Auth sub-screens and where "back" leads; entry screens (sign in, sign up, workspace pick) have none.
const PARENT: [RegExp, string, string][] = [
  [/^\/(sign-in\/mfa|forgot-password|reset-password|verify-email-pending|verify-email|auth\/error)$/, "/sign-in", "Sign in"],
  [/^\/invite\//, "/sign-in", "Sign in"],
  [/^\/new-workspace$/, "/select-workspace", "Workspaces"],
];

/** Back link above an auth card, derived from the path. */
export function AuthBack() {
  const path = usePathname();
  const p = PARENT.find(([re]) => re.test(path));
  if (!p) return null;
  return (
    <Link href={p[1]} aria-label={`Back to ${p[2]}`} className="group/back mb-6 inline-flex w-fit items-center gap-2.5 rounded-full text-sm font-medium text-navy-600 outline-none hover:text-navy-900 focus-visible:ring-2 focus-visible:ring-brand-500">
      <span className="flex size-9 items-center justify-center rounded-full bg-pure-white shadow-card ring-1 ring-navy-900/10">
        <ArrowLeft aria-hidden className="size-[18px] transition-transform motion-safe:group-hover/back:-translate-x-0.5" />
      </span>
      {p[2]}
    </Link>
  );
}
