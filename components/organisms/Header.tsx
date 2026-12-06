"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/atoms/Logo";
import { Badge } from "@/components/atoms/Badge";
import { ButtonLink, ArrowLink } from "@/components/atoms/Button";
import { IconBox } from "@/components/atoms/IconBox";
import { NavFlipLink } from "@/components/molecules/NavFlipLink";
import { nav, products } from "@/lib/content";
import { cn } from "@/lib/cn";

export function Header() {
  const [menu, setMenu] = useState(false); // desktop products menu
  const [mobile, setMobile] = useState(false);
  const [mobileProducts, setMobileProducts] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setMenu(false), setMobile(false));
    const onDown = (e: PointerEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setMenu(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => (window.removeEventListener("keydown", onKey), window.removeEventListener("pointerdown", onDown));
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  return (
    <header ref={wrap} className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur-sm">
      <div className="flex h-[78px] items-center justify-between gap-6 px-5 sm:px-10 lg:px-8 xl:px-[max(2.5rem,calc((100cqw-1192px)/2))]">
        <Link href="/" aria-label="Komputy home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden h-full items-center lg:flex">
          <button
            type="button"
            aria-expanded={menu}
            aria-controls="products-menu"
            onClick={() => setMenu((v) => !v)}
            onMouseEnter={() => setMenu(true)}
            className={cn("flex h-full items-center gap-1.5 border-x border-line px-6 text-[0.95rem] transition-colors", menu && "bg-wash")}
          >
            Products
            <ChevronDown className={cn("size-4 transition-transform duration-300", menu && "rotate-180")} strokeWidth={1.75} aria-hidden />
          </button>
          {nav.map((n) => (
            <NavFlipLink key={n.label} href={n.href} label={n.label} className="flex h-full items-center border-r border-line px-6 text-[0.95rem]" />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink href="/sign-in" variant="outline" className="h-12 px-6">Log in</ButtonLink>
          <ButtonLink href="/sign-up" arrow className="h-12 px-6">Start free trial</ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center border border-line lg:hidden"
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-expanded={mobile}
          onClick={() => setMobile((v) => !v)}
        >
          {mobile ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
        </button>
      </div>

      {/* Desktop products mega-menu */}
      <div
        id="products-menu"
        onMouseLeave={() => setMenu(false)}
        className={cn(
          "absolute inset-x-0 top-full hidden origin-top border-y border-line bg-paper transition-[opacity,transform,visibility] duration-200 ease-out-expo lg:block",
          menu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="lg:px-8 xl:px-[max(2.5rem,calc((100cqw-1192px)/2))]">
        <ul className="grid grid-cols-4 border-x border-line">
          {products.map((p, i) => (
            <li key={p.name} className={cn("border-r border-line last:border-r-0", p.status === "soon" && "bg-ochre-wash/60")}>
              <Link
                href={p.href}
                onClick={() => setMenu(false)}
                tabIndex={menu ? 0 : -1}
                className={cn("group relative flex h-full flex-col gap-4 p-6 transition-[background-color,opacity,filter] hover:bg-wash before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:origin-left before:scale-x-0 before:transition-transform before:duration-300 hover:before:scale-x-100", p.status === "soon" ? "before:bg-ochre hover:bg-ochre-wash" : i === 0 ? "before:bg-coral" : "before:bg-blue")}
              >
                <IconBox icon={p.icon} tone={p.status === "soon" ? "ochre" : "blue"} />
                <span>
                  <span className="block font-display text-h3">{p.name}</span>
                  <span className="mt-1 block text-[0.92rem] text-ink-2">{p.text}</span>
                </span>
                <span className="mt-auto flex items-center justify-between pt-2">
                  <Badge status={p.status} />
                  <span className={cn("inline-flex size-6 items-center justify-center transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5", p.status === "soon" ? "bg-ochre-wash text-ochre-ink" : "bg-blue text-on-brand")}>
                    <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        </div>
        <div className="border-t border-line bg-wash">
        <div className="lg:px-8 xl:px-[max(2.5rem,calc((100cqw-1192px)/2))]">
        <div className="flex items-center justify-between border-x border-line px-6 py-3">
          <p className="text-[0.92rem] text-ink-2">Not sure which one fits?</p>
          <div className="flex items-center gap-6">
            <ArrowLink href="/contact" tabIndex={menu ? 0 : -1}>Talk to us</ArrowLink>
            <ButtonLink href="/pricing" variant="outline" className="h-10 px-4" tabIndex={menu ? 0 : -1}>Compare plans</ButtonLink>
          </div>
        </div>
        </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "fixed inset-x-0 top-[69px] bottom-0 overflow-y-auto bg-paper transition-[opacity,visibility] duration-200 lg:hidden",
          mobile ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="flex min-h-full flex-col px-5 pb-8">
          <button
            type="button"
            aria-expanded={mobileProducts}
            onClick={() => setMobileProducts((v) => !v)}
            className="flex items-center justify-between border-b border-line py-4 text-lg"
          >
            Products <span className="font-mono text-xl leading-none" aria-hidden>{mobileProducts ? "-" : "+"}</span>
          </button>
          <ul className={cn("grid transition-[grid-template-rows] duration-300 ease-out-expo", mobileProducts ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
            <li className="overflow-hidden">
              {products.map((p) => (
                <Link key={p.name} href={p.href} onClick={() => setMobile(false)} className={cn("flex items-center justify-between border-b border-line py-3.5 pl-3 font-mono text-[0.82rem]", p.status === "soon" && "text-ink-2 opacity-70")}>
                  {p.name}
                  <Badge status={p.status} />
                </Link>
              ))}
            </li>
          </ul>
          {[...nav, { label: "Contact", href: "#contact" }].map((n) => (
            <Link key={n.label} href={n.href} onClick={() => setMobile(false)} className="flex items-center justify-between border-b border-line py-4 text-lg">
              {n.label}
              <span aria-hidden>→</span>
            </Link>
          ))}
          <div className="mt-8 flex flex-col gap-3">
            <ButtonLink href="/sign-up" arrow onClick={() => setMobile(false)}>Start free trial</ButtonLink>
            <ButtonLink href="/sign-in" variant="outline" onClick={() => setMobile(false)}>Log in</ButtonLink>
          </div>
          <a href="mailto:sales@komputy.com" className="mt-8 text-center font-mono text-tag uppercase">sales@komputy.com</a>
        </nav>
      </div>
    </header>
  );
}
