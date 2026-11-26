"use client";

import Link from "next/link";
import type { RenderLink } from "@/components/blocks/app-shell/shared";

/** Plugs Next `Link` into the app-shell blocks' `renderLink` slot. */
export const nextLink: RenderLink = ({ href, children, ...rest }) => (
  <Link href={href} {...rest}>
    {children}
  </Link>
);
