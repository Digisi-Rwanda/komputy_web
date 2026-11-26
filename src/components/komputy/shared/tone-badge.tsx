import { StatusBadge } from "@/components/ui/status-badge";
import type { Tone } from "@/types/ui";
import type { ReactNode } from "react";

const VARIANT = { neutral: "neutral", positive: "success", warning: "warning", negative: "error", info: "new" } as const;

/** Komputy status tone → dub StatusBadge. */
export function ToneBadge({ tone, children, icon = null }: { tone: Tone; children: ReactNode; icon?: null | undefined }) {
  return <StatusBadge variant={VARIANT[tone]} icon={icon}>{children}</StatusBadge>;
}
