import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/organisms/Header";
import { Footer } from "@/components/organisms/Footer";
import { Hl } from "@/components/atoms/Hl";
import { RegMark } from "@/components/atoms/Section";
import { RiseLines } from "@/components/motion/RiseLines";
import { Reveal } from "@/components/motion/Reveal";

export const metadata = { title: "Page not found | Komputy", robots: { index: false } };

const links = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products/ecl" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <div className="min-h-screen md:px-6 bg-[repeating-linear-gradient(0deg,transparent_0_5px,rgb(228_231_236/0.7)_5px_6px)]">
      <div className="@container overflow-x-clip bg-paper md:border-x md:border-line">
        <Header />
        <main id="main" className="relative overflow-hidden border-b border-line">
          <RegMark className="-bottom-1.5 -left-1.5" />
          <RegMark className="-right-1.5 -bottom-1.5" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-70 lg:w-3/5">
            <Image src="/images/hero/terrain.webp" alt="" fill sizes="60vw" className="object-cover object-bottom" />
            <span className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent" />
          </div>
          <div className="relative px-5 py-20 sm:px-10 lg:px-sheet lg:py-28">
            <p className="font-mono text-[1.1rem] uppercase text-ink-2">Error 404</p>
            <p aria-hidden className="mt-4 font-display text-[clamp(7rem,22vw,17rem)] leading-[0.85] tracking-[-0.06em]">404</p>
            <RiseLines className="mt-10 max-w-[16ch] font-display text-h2">
              This page moved, or <Hl>never existed.</Hl>
            </RiseLines>
            <p className="mt-6 text-lead text-ink-2">The link may be old. Try one of these instead.</p>
            <Reveal stagger={0.08} className="mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="group flex h-20 items-center justify-between border border-line-blue bg-white px-6 font-display text-h3 transition-colors hover:border-blue hover:bg-wash">
                  {l.label}
                  <span className="inline-flex size-9 items-center justify-center bg-blue text-white transition-transform group-hover:translate-x-1">
                    <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                  </span>
                </Link>
              ))}
            </Reveal>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
