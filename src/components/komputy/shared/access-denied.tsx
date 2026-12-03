import type { ReactNode } from "react";
import { Lock } from "lucide-react";

/** Full-area "no access" state (replaces the old forbidden/unauthorized routes). */
export function AccessDenied({
  title = "You don't have access to this page",
  description = "Ask a workspace administrator for the role you need.",
  action,
}: { title?: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <span className="bg-mint-100 text-brand-800 flex size-12 items-center justify-center rounded-full">
        <Lock className="size-5" aria-hidden />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <h1 className="text-content-emphasis text-lg font-semibold">{title}</h1>
        <p className="text-content-subtle text-sm">{description}</p>
      </div>
      {action}
    </div>
  );
}
