import Link from "next/link";
import { Logo } from "@/components/atoms/Logo";
import { RegMark } from "@/components/atoms/Section";
import { NewsletterForm } from "@/components/molecules/NewsletterForm";
import { footer } from "@/lib/content";

/** Giant wordmark filled with a dot pattern, cropped by the page bottom. */
function DotWordmark() {
  return (
    <svg viewBox="0 0 1000 200" className="block w-full translate-y-[18%]" aria-hidden>
      <defs>
        <pattern id="wm-dots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="#2F5BEA" opacity=".55" />
        </pattern>
      </defs>
      <text x="500" y="190" textAnchor="middle" fontSize="222" fontFamily="var(--font-matex), sans-serif" letterSpacing="-10" fill="url(#wm-dots)">
        KOMPUTY
      </text>
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <RegMark className="-top-1.5 -left-1.5" />
      <RegMark className="-top-1.5 -right-1.5" />
      <div className="grid gap-14 px-5 pt-20 pb-14 sm:px-10 lg:grid-cols-12 lg:px-16">
        <div className="lg:col-span-4">
          <Logo tone="white" />
          <p className="mt-10 text-[1rem] text-white/85">Subscribe to our newsletter</p>
          <div className="mt-4">
            <NewsletterForm />
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8 lg:pl-10">
          {footer.map((c) => (
            <div key={c.title}>
              <h2 className="font-display text-[1.05rem]">{c.title}</h2>
              <ul className="mt-5 flex flex-col gap-3">
                {c.links.map(([l, href]) => (
                  <li key={l}>
                    <Link href={href} className="text-[0.92rem] text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="flex flex-col gap-4 border-t border-white/15 px-5 py-6 text-[0.85rem] sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">
        <p className="flex items-center gap-2.5">
          <span className="relative flex size-2.5" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2.5 rounded-full bg-ok" />
          </span>
          All systems operational
        </p>
        <p className="font-mono text-[0.75rem] uppercase text-white/80">Powered by FSC (Rwanda) Limited</p>
        <p className="font-mono text-[0.75rem] uppercase text-white/80">© 2026 Komputy</p>
      </div>
      <DotWordmark />
    </footer>
  );
}
