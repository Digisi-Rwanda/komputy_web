import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import type { RunStatus } from "@/types/domain";
import type { Tone } from "@/types/ui";

export const RUN_STATUS: Record<RunStatus, [Tone, string]> = {
  draft: ["neutral", "Draft"], validating: ["info", "Validating"], ready: ["info", "Ready"], computing: ["info", "Computing"], failed: ["negative", "Failed"],
  "needs-review": ["warning", "Needs review"], returned: ["warning", "Returned"], "signed-off": ["positive", "Signed off"], archived: ["neutral", "Archived"],
};

export const RunStatusBadge = ({ status }: { status: RunStatus }) => <ToneBadge tone={RUN_STATUS[status][0]}>{RUN_STATUS[status][1]}</ToneBadge>;
