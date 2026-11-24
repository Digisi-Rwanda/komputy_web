import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { ServiceStatePill } from "@/components/atoms/StatusPill";
import { service } from "@/lib/services";
import type { ServiceId, ServiceState } from "@/types/domain";

// A product the institution does not use yet (or the person has no role in): quiet card in "More from Komputy".
export function MoreCard({ id, state, noRole }: { id: ServiceId; state: ServiceState; noRole?: boolean }) {
  const s = service(id), soon = !s.live;
  return (
    <article className="flex flex-col gap-3 rounded-card border border-line bg-gradient-to-b from-raised to-canvas p-5 shadow-panel">
      <header className="flex items-center gap-3">
        <span className="inline-flex size-9 items-center justify-center rounded-card bg-surface text-accent"><Icon name={id} /></span>
        <div className="flex-1"><p className="text-h4 text-fg">{s.standard}</p><p className="text-small text-fg-muted">{s.name}</p></div>
        <ServiceStatePill state={soon ? "coming-soon" : noRole ? "locked" : state} />
      </header>
      <p className="text-small text-fg-body">{s.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        {noRole ? <span className="inline-flex items-center gap-1.5 text-small text-fg-muted"><Lock className="size-3.5" aria-hidden />Ask your administrator</span>
          : soon ? <Button asChild size="sm" variant="secondary"><Link href={`/locked/${id}`}>Request interest</Link></Button>
          : <Button asChild size="sm" variant="secondary"><Link href={`/locked/${id}`}>Request access</Link></Button>}
        {!soon && <Button asChild size="sm" variant="ghost"><Link href={`/services/${id}`}>Learn more</Link></Button>}
      </div>
    </article>
  );
}
