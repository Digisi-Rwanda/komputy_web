"use client";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { Label } from "@/components/app/atoms/Misc";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Halftone } from "@/components/app/molecules/Halftone";
import { Cell, linkCls } from "@/components/app/screens/ecl/parts";
import { PRODUCTS, SOON, type SoonId } from "@/lib/app/adapters/shell";
import { useSession } from "@/lib/auth/session";
import { useWaitlist } from "@/lib/hooks/access";

/** A product not yet released: what it will do, when, and a one-click waitlist. Same frame as the locked Leases page. */
export function SoonProduct({ id }: { id: SoonId }) {
  const pr = PRODUCTS.find((p) => p.id === id)!;
  const d = SOON[id];
  const { user } = useSession();
  const join = useWaitlist();
  return (
    <div className="relative mx-auto max-w-[760px] pt-24 sm:pt-32">
      <Halftone variant={pr.art as "gauge" | "shield"} className="pointer-events-none absolute -top-2 right-0 w-[min(420px,80%)] opacity-90" />
      <Cell className="relative">
        <p className="flex items-center gap-3"><Label>{pr.code}</Label><StatusChip status="soon" /></p>
        <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.4rem)] leading-tight tracking-[-0.03em] text-ink">{pr.name}</h1>
        <p className="mt-2 max-w-lg font-ui text-body">{pr.body}</p>
        <ul className="mt-5 grid gap-2 font-ui text-sm text-ink">
          {d.features.map((f) => <li key={f} className="flex gap-2.5"><span aria-hidden className="mt-1.5 size-1.5 shrink-0 bg-blue" />{f}</li>)}
        </ul>
        <p className="mt-5 font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase">Expected · {d.eta}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4" role="status">
          {join.isSuccess ? (
            <p className="flex items-center gap-2 font-ui text-sm text-ink"><Check aria-hidden className="size-4 text-s1" />You’re on the list. We’ll email {join.data.email || user.email} when it opens.</p>
          ) : (
            <Button variant="primary" loading={join.isPending} onClick={() => join.mutate(id)}>Notify me when it opens</Button>
          )}
          <Link href="/hub" className={linkCls}>Back to Product Hub <ArrowRight className="size-3" /></Link>
        </div>
      </Cell>
    </div>
  );
}
