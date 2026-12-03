import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";
import { ServiceIcon } from "@/components/komputy/workspace/shared/service-meta";
import { card } from "@/components/komputy/workspace/shared/section";
import type { AttentionItem } from "@/types/domain";

/** Unified inbox: one row per item, one click to act. Stacks on phones. */
export function AttentionList({ items }: { items: AttentionItem[] }) {
  if (!items.length)
    return <p className={`${card} text-content-subtle flex items-center justify-center gap-2 p-6 text-sm`}><CircleCheck className="size-4 text-content-success" aria-hidden />Nothing needs your attention. Nice.</p>;
  return (
    <ul className={`${card} divide-border-subtle divide-y`}>
      {items.map((a) => (
        <li key={a.id} className="hover:bg-bg-muted/60 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors sm:flex-nowrap">
          <ServiceIcon id={a.service} className="size-8" />
          <Link href={a.href} className="min-w-0 flex-1 basis-48">
            <span className="text-content-emphasis block truncate text-sm font-medium">{a.title}</span>
            <span className="text-content-subtle block truncate text-xs">{a.meta}</span>
          </Link>
          <ToneBadge tone={a.status[0]}>{a.status[1]}</ToneBadge>
          <span className="text-content-muted w-10 shrink-0 text-right font-mono text-xs">{a.age}</span>
          <LinkButton href={a.href} text={a.action} variant={a.action === "Review" ? "primary" : "secondary"} />
        </li>
      ))}
    </ul>
  );
}
