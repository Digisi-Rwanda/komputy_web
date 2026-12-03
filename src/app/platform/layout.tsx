import type { Metadata } from "next";

// private screens: keep them out of search results even when linked from elsewhere
export const metadata: Metadata = { robots: { index: false, follow: false } };

import { PlatformShell } from "@/components/komputy/shell/platform-shell";

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return <PlatformShell>{children}</PlatformShell>;
}
