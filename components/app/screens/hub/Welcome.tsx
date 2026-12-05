"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/lib/auth/session";
import { useOnboarding, useOnboardingMe } from "@/lib/hooks/shell";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Database,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Modal } from "@/components/app/molecules/Overlays";

const OPTIONS = [
  {
    icon: Database,
    title: "Try it with sample data",
    caption: "See a full ECL run on 60 demo loans in about 2 minutes.",
  },
  {
    icon: SlidersHorizontal,
    title: "Set up your own data",
    caption: "Segments, collateral types, thresholds and templates.",
  },
  {
    icon: Users,
    title: "Invite your team",
    caption: "Reviewers sign off, analysts prepare and upload.",
  },
];

/** First-run modal over the hub, opened by ?welcome=1. Must sit inside <Suspense> (reads search params). */
export function Welcome() {
  const session = useSession();
  const firstName = session.user.name.split(" ")[0] ?? "";
  const workspace = session.workspace.name;
  const onboarding = useOnboarding();
  const seen = useOnboardingMe();
  const forced = useSearchParams().get("welcome") === "1";
  const open = forced || (!!onboarding.data && !onboarding.data.welcomed && !seen.isPending && !seen.isSuccess);
  const router = useRouter();
  const [picked, setPicked] = useState<number[]>([0]);
  const close = () => {
    if (onboarding.data && !onboarding.data.welcomed) seen.mutate({ welcomed: true });
    if (forced) router.replace("/hub", { scroll: false });
  };

  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && close()}
      width={560}
      className="p-6 text-center"
      title={
        <>
          <span
            aria-hidden
            className="mx-auto mb-4 grid size-11 place-items-center bg-blue"
          >
            <span className="size-5 border-[3px] border-white" />
          </span>
          <span className="block font-display text-[1.6rem] leading-tight font-normal tracking-[-0.03em]">
            Welcome to Komputy, {firstName}.
          </span>
        </>
      }
      description={`${workspace} is ready. How would you like to start?`}
    >
      <ul className="mt-5 border border-line text-left">
        {OPTIONS.map((o, i) => {
          const on = picked.includes(i);
          return (
            <li key={o.title} className="border-b border-line last:border-b-0">
              <button
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setPicked(on ? picked.filter((p) => p !== i) : [...picked, i])
                }
                className={cn(
                  "flex w-full items-center gap-4 px-4 py-3.5 text-left font-ui transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue",
                  on ? "bg-wash outline outline-line-blue" : "hover:bg-fill",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-4 shrink-0 place-items-center border",
                    on
                      ? "border-blue bg-blue text-white"
                      : "border-line-2 bg-white",
                  )}
                >
                  {on && <Check strokeWidth={3} className="size-3" />}
                </span>
                <o.icon
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-6 shrink-0 text-ink"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">
                    {o.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-body">
                    {o.caption}
                  </span>
                </span>
                <ChevronRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-4 text-body"
                />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 border-t border-line pt-4 font-mono text-[0.68rem] tracking-[0.06em] text-ink uppercase">
        You can do all three later from the hub checklist.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="primary" size="sm" onClick={() => (close(), router.push("/ecl/get-started"))}>
          Start with sample data <ArrowRight aria-hidden className="size-3.5" />
        </Button>
        <Button size="sm" onClick={() => (close(), router.push("/ecl/setup"))}>
          Set up my workspace
        </Button>
        <button
          type="button"
          onClick={close}
          className="ml-1 font-mono text-[0.68rem] tracking-[0.05em] text-ink uppercase underline underline-offset-2 hover:text-blue focus-visible:outline-2 focus-visible:outline-blue"
        >
          Skip for now
        </button>
      </div>
      <div
        className="mt-5 flex items-center gap-1.5 font-mono text-[0.68rem] text-body tabular-nums"
        aria-label="Step 1 of 3"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden
            className={cn("size-2 border border-blue", i === 0 && "bg-blue")}
          />
        ))}
        <span className="ml-2" aria-hidden>
          1 / 3
        </span>
      </div>
    </Modal>
  );
}
