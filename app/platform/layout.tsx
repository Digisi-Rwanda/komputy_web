import type { Metadata } from "next";
import { Suspense } from "react";
import { Providers } from "@/components/app/providers/Providers";
import { PlatformFrame } from "@/components/app/platform/PlatformFrame";

// private screens: keep them out of search results even when linked from elsewhere
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-frame" />}>
      <Providers>
        <PlatformFrame>{children}</PlatformFrame>
      </Providers>
    </Suspense>
  );
}
