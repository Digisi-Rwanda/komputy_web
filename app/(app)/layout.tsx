import { Suspense } from "react";
import { AppShell } from "@/components/app/shell/AppShell";
import { Providers } from "@/components/app/providers/Providers";

// The shell reads the pathname (active nav, breadcrumb), so it streams in; the grey-blue frame shows meanwhile.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-frame" />}>
      <Providers>
        <AppShell>{children}</AppShell>
      </Providers>
    </Suspense>
  );
}
