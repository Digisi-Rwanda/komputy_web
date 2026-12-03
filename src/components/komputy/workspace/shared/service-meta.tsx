import { ChartPie, Gauge, Building2, Umbrella, Users } from "lucide-react";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import type { ServiceId, ServiceState } from "@/types/domain";
import type { Tone } from "@/types/ui";

const ICONS = { ecl: ChartPie, leases: Building2, "credit-score": Gauge, ifrs17: Umbrella, workspace: Users } as const;

/** Product glyph in a soft round tile. */
export function ServiceIcon({ id, className }: { id: ServiceId | "workspace"; className?: string }) {
  const I = ICONS[id];
  return (
    <span className={`bg-mint-100 text-brand-800 inline-flex size-9 shrink-0 items-center justify-center rounded-full ${className ?? ""}`}>
      <I className="size-4" aria-hidden />
    </span>
  );
}

const STATE: Record<ServiceState, [Tone, string]> = {
  active: ["positive", "Active"], trial: ["warning", "Trial"], "trial-expired": ["warning", "Trial ended"], suspended: ["negative", "Suspended"],
  expired: ["neutral", "Expired"], requested: ["info", "Requested"], locked: ["neutral", "Not active"], "coming-soon": ["info", "Coming soon"],
};
export function ServiceStateBadge({ state }: { state: ServiceState }) {
  const [tone, label] = STATE[state];
  return <ToneBadge tone={tone}>{label}</ToneBadge>;
}
