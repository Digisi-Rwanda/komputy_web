import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowSlide } from "@/components/atoms/Button";
import { Hl } from "@/components/atoms/Hl";
import { Logo } from "@/components/atoms/Logo";
import { Reveal } from "@/components/motion/Reveal";
import type { Panel } from "@/lib/content/auth";

const ALT = {
  signIn: ["Already have an account?", "Log in", "/sign-in"],
  signUp: ["New to Komputy?", "Start free trial", "/sign-up"],
} as const;

/** Split auth screen: navy facts panel on the left (lg+), the form centred in a card on the right. */
export function AuthShell({ title, lead, panel, alt, children }: {
  title: [string, string]; lead?: ReactNode; panel: Panel; alt?: keyof typeof ALT; children: ReactNode;
}) {
  const a = alt && ALT[alt];
  return (
    <>
      <header className="relative flex h-16 items-center justify-between gap-4 border-b border-line px-5 sm:px-8 lg:h-[72px]">
        <Link href="/" aria-label="Komputy home" className="shrink-0"><Logo /></Link>
        {a && (
          <p className="flex items-center gap-2 font-mono text-[0.72rem] uppercase sm:text-tag">
            <span className="hidden text-ink sm:inline">{a[0]}</span>
            <Link href={a[2]} className="group/link inline-flex items-center gap-1.5 text-blue hover:underline underline-offset-4">{a[1]}<ArrowSlide /></Link>
          </p>
        )}
      </header>
      <div className="grid flex-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
        <aside aria-label="Why Komputy" className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:items-center">
          <ul className="relative z-10 -mt-[12vh] flex flex-col gap-7 px-12 xl:px-16">
            {panel.facts.map((f) => (
              <li key={f} className="flex gap-4 text-[1.3rem] leading-snug tracking-[-0.01em] text-white/90">
                <span aria-hidden className="mt-2 size-3 shrink-0 bg-brand-light" />
                {f}
              </li>
            ))}
          </ul>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]">
            {/* terrain alpha as a mask, painted in brand teal */}
            <span className="absolute inset-0 bg-[#14B8A6] [mask-image:url(/images/hero/terrain.webp)] [mask-position:bottom] [mask-repeat:no-repeat] [mask-size:cover]" />
          </div>
        </aside>
        <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
          <Reveal className="w-full max-w-[640px] border border-line bg-white p-7 sm:p-12 lg:p-14">
            <h1 className="font-display text-[2.2rem] leading-[1.05] tracking-[-0.035em] text-ink sm:text-[2.8rem]">
              {title[0]} <Hl>{title[1]}</Hl>
            </h1>
            {lead && <p className="mt-4 text-[1.1rem] text-ink-2">{lead}</p>}
            {/* zoom scales the shared form atoms up here only, without touching their app-wide sizes */}
            <div className="mt-10 sm:[zoom:1.15]">{children}</div>
          </Reveal>
          <p className="mt-6 flex gap-5 font-mono text-[0.78rem] uppercase text-muted">
            <Link href="/legal/terms" className="hover:text-ink">Terms</Link>
            <Link href="/legal/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/contact" className="hover:text-ink">Help</Link>
          </p>
        </div>
      </div>
    </>
  );
}

/** Small mono text link used inside auth forms. */
export const authLink = "text-blue underline-offset-4 hover:underline";
