import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowSlide } from "@/components/atoms/Button";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Hl } from "@/components/atoms/Hl";
import { Logo } from "@/components/atoms/Logo";
import { RegMark } from "@/components/atoms/Section";
import { Reveal } from "@/components/motion/Reveal";
import { RiseLines } from "@/components/motion/RiseLines";
import type { Panel } from "@/lib/content/auth";

const ALT = {
  signIn: ["Already have an account?", "Log in", "/sign-in"],
  signUp: ["New to Komputy?", "Start free trial", "/sign-up"],
} as const;

/** Split auth screen: top bar, eyebrow + two-tone h1 + form on the left, navy facts panel on the right (lg+). */
export function AuthShell({ eyebrow, title, lead, panel, alt, children }: {
  eyebrow: string; title: [string, string]; lead?: ReactNode; panel: Panel; alt?: keyof typeof ALT; children: ReactNode;
}) {
  const a = alt && ALT[alt];
  return (
    <>
      <header className="relative flex h-16 items-center justify-between gap-4 border-b border-line px-5 sm:px-8 lg:h-[72px]">
        <RegMark className="-bottom-1.5 -left-1.5" />
        <RegMark className="-right-1.5 -bottom-1.5" />
        <Link href="/" aria-label="Komputy home" className="shrink-0"><Logo /></Link>
        {a && (
          <p className="flex items-center gap-2 font-mono text-[0.72rem] uppercase sm:text-tag">
            <span className="hidden text-ink sm:inline">{a[0]}</span>
            <Link href={a[2]} className="group/link inline-flex items-center gap-1.5 text-blue hover:underline underline-offset-4">{a[1]}<ArrowSlide /></Link>
          </p>
        )}
      </header>
      <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="flex flex-col px-5 pt-12 pb-10 sm:px-10 lg:px-16 lg:pt-16">
          <div className="w-full max-w-[460px]">
            <Eyebrow>{eyebrow}</Eyebrow>
            <RiseLines className="mt-5 font-display text-[2.6rem] leading-[1.02] tracking-[-0.035em] text-ink sm:text-[3.2rem]">
              {title[0]}<br /><Hl>{title[1]}</Hl>
            </RiseLines>
            {lead && <p className="mt-4 text-[1rem] text-ink-2">{lead}</p>}
            <Reveal delay={0.3} className="mt-8">{children}</Reveal>
          </div>
          <p className="mt-auto flex gap-5 pt-12 font-mono text-[0.7rem] uppercase text-muted">
            <Link href="/legal/terms" className="hover:text-ink">Terms</Link>
            <Link href="/legal/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/contact" className="hover:text-ink">Help</Link>
          </p>
        </div>
        <aside aria-label="Why Komputy" className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col">
          <ul className="relative z-10 flex flex-col gap-7 px-12 pt-16 xl:px-14">
            {panel.facts.map((f) => (
              <li key={f} className="flex gap-4 text-[1.3rem] leading-snug tracking-[-0.01em] text-white/90">
                <span aria-hidden className="mt-2 size-3 shrink-0 bg-blue" />
                {f}
              </li>
            ))}
          </ul>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%]">
            {/* terrain alpha as a mask, painted in brand blue */}
            <span className="absolute inset-0 bg-[#3b6cff] [mask-image:url(/images/hero/terrain.webp)] [mask-position:bottom] [mask-repeat:no-repeat] [mask-size:cover]" />
          </div>
          <p className="relative z-10 mt-auto px-12 pb-12 font-mono text-tag uppercase text-white/85 xl:px-14">{panel.foot}</p>
        </aside>
      </div>
    </>
  );
}

/** Small mono text link used inside auth forms. */
export const authLink = "text-blue underline-offset-4 hover:underline";
