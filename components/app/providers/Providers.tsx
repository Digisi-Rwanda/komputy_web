"use client";
import { QueryProvider } from "@/lib/query/client";
import { SessionProvider, useSession } from "@/lib/auth/session";
import { StepUpProvider } from "@/lib/auth/step-up";
import { useRealtime } from "@/lib/realtime";
import { IdleSignOut } from "./IdleSignOut";

function Realtime() {
  const s = useSession();
  useRealtime(!!s.data);
  return null;
}

/** Everything the signed-in app needs: query cache, session, step-up confirm, realtime invalidation. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <SessionProvider>
        <StepUpProvider>
          <Realtime />
          <IdleSignOut />
          {children}
        </StepUpProvider>
      </SessionProvider>
    </QueryProvider>
  );
}
