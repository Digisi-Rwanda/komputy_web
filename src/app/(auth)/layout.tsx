import type { Metadata } from "next";

// private screens: keep them out of search results even when linked from elsewhere
export const metadata: Metadata = { robots: { index: false, follow: false } };

import type { ReactNode } from "react";
import { AuthFrame } from "@/components/komputy/auth/auth-frame";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthFrame>{children}</AuthFrame>;
}
