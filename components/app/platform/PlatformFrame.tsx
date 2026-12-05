"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/auth/session";
import { LogoMark } from "@/components/atoms/Logo";
import { Button } from "../atoms/Button";
import { Skeleton } from "../atoms/Misc";
import { Banner, EmptyState } from "../molecules/Cards";
import { Toaster } from "../molecules/Toast";

const NAV = [
  ["Overview", "/platform"], ["Workspaces", "/platform/workspaces"], ["Requests", "/platform/requests"], ["Services & plans", "/platform/services"],
  ["Users", "/platform/users"], ["Engines", "/platform/engines"], ["Health", "/platform/health"], ["Audit", "/platform/audit"],
] as const;

/** Staff console frame: top bar + section tabs. proxy.ts already blocks non-staff tokens; this is the client-side fallback. */
export function PlatformFrame({ children }: { children: React.ReactNode }) {
  const s = useSession();
  const path = usePathname();
  const active = NAV.filter(([, h]) => path === h || path.startsWith(h + "/")).at(-1)?.[1];
  return (
    <div className="min-h-dvh bg-frame font-ui text-ink md:p-3">
      <div className="min-h-[calc(100dvh-1.5rem)] border-line-2 bg-white md:border">
        <header className="flex h-14 items-center gap-3 border-b border-line px-4">
          <Link href="/platform" aria-label="Platform console" className="flex items-center gap-2">
            <LogoMark className="size-6" />
            <span className="border border-line-blue bg-wash px-1.5 font-mono text-[0.66rem] tracking-[0.06em] text-blue uppercase">Platform</span>
          </Link>
          <span className="ml-auto truncate text-sm text-body">{s.user.email}</span>
          <Button size="sm" href="/hub">Product Hub</Button>
        </header>
        <nav aria-label="Platform" className="flex gap-1 overflow-x-auto border-b border-line px-4">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} aria-current={href === active ? "page" : undefined}
              className={cn("-mb-px border-b-2 px-3 py-2.5 text-sm whitespace-nowrap", href === active ? "border-blue text-ink" : "border-transparent text-body hover:text-ink")}>{label}</Link>
          ))}
        </nav>
        <div className="px-4 pt-4 sm:px-6"><Banner tone="info">Platform staff see counts and metadata only. Client results require an approved support session.</Banner></div>
        {s.loading ? <div className="p-6"><Skeleton className="h-64 w-full" /></div>
          : s.role === "staff" ? children
          : <EmptyState icon={ShieldAlert} title="Platform console is for Komputy staff" actions={<Button variant="primary" href="/hub">Back to Product Hub</Button>}>Your current role can&apos;t open the staff console.</EmptyState>}
      </div>
      <Toaster />
    </div>
  );
}
