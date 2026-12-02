"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { cn } from "@/lib/utils";

type Copy = {
  pill: string;
  title: string;
  sub: string;
  steps: string[];
  active?: number;
};

const signUp: Copy = {
  pill: "14 day free trial",
  title: "Start your first close.",
  sub: "No card required. Sample data ready the moment you sign in.",
  steps: [
    "Create your account",
    "Pick your services",
    "Upload a loan tape or try the sample",
  ],
  active: 0,
};
const signIn: Copy = {
  pill: "Welcome back",
  title: "Pick up where you left off.",
  sub: "Your runs, reviews and reports are where you left them.",
  steps: [
    "Inputs checked before every run",
    "Every figure traced to its source",
    "Sign off with a full audit trail",
  ],
};
const recover: Copy = {
  pill: "Account help",
  title: "Back in, in a minute.",
  sub: "We'll email you a secure link. It expires after one use.",
  steps: [
    "Enter your work email",
    "Open the link we send",
    "Choose a new password",
  ],
  active: 0,
};

const byPath: [string, Copy][] = [
  ["/sign-up", signUp],
  ["/verify-email", signUp],
  ["/new-workspace", { ...signUp, active: 1 }],
  ["/forgot-password", recover],
  ["/reset-password", { ...recover, active: 2 }],
];

/** Left side of the auth frame: navy panel with teal glows, a pill, a big title and three glass steps (copy per route). */
export function AuthPanel() {
  const path = usePathname();
  const c = byPath.find(([p]) => path.startsWith(p))?.[1] ?? signIn;
  return (
    <aside className="relative isolate flex flex-col overflow-hidden rounded-[28px] bg-navy-900 p-6 text-pure-white sm:p-8 lg:p-[clamp(2rem,3.5vw,3.5rem)]">
      {/* glows: teal light from the top left, a deep navy pool bottom right */}
      <span
        aria-hidden
        className="absolute -left-[20%] -top-[25%] -z-10 size-[80%] rounded-full bg-brand-500/45 blur-[90px]"
      />
      <span
        aria-hidden
        className="absolute -bottom-[30%] left-[10%] -z-10 size-[70%] rounded-full bg-brand-400/30 blur-[110px]"
      />
      <span
        aria-hidden
        className="absolute -bottom-[20%] -right-[15%] -z-10 size-[55%] rounded-full bg-navy-975 blur-[80px]"
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />

      <Link
        href="/"
        aria-label="Komputy home"
        className="self-start rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
      >
        <KomputyLogo tone="light" />
      </Link>

      <div className="mt-6 lg:mt-auto">
        <span className="inline-flex rounded-full bg-pure-white/15 px-4 py-1.5 text-[13px] font-semibold ring-1 ring-pure-white/20 backdrop-blur">
          {c.pill}
        </span>
        <p className="font-display mt-5 hidden lg:block text-balance text-[clamp(1.75rem,1rem+2.6vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.025em]">
          {c.title}
        </p>
        <p className="mt-3 hidden max-w-[28rem] lg:block text-pretty text-[15px] leading-relaxed text-navy-100/80 sm:text-base">
          {c.sub}
        </p>
        <ol className="mt-8 hidden grid-cols-3 gap-3 lg:grid">
          {c.steps.map((s, i) => {
            const on = c.active === i;
            return (
              <li
                key={s}
                aria-current={on ? "step" : undefined}
                className={cn(
                  "flex min-h-[132px] flex-col justify-between gap-6 rounded-[20px] p-4 text-[14px] font-medium leading-snug",
                  on
                    ? "bg-pure-white text-navy-900 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)]"
                    : "bg-pure-white/10 text-pure-white/85 ring-1 ring-pure-white/15 backdrop-blur",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-[13px] font-semibold",
                    on
                      ? "bg-navy-900 text-pure-white"
                      : "ring-1 ring-pure-white/50",
                  )}
                >
                  {i + 1}
                </span>
                {s}
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
