"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, REDUCED } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Nav link whose letters flip 360° on the X axis, staggered, on hover (Brik nav). */
export function NavFlipLink({ href, label, className, onClick }: { href: string; label: string; className?: string; onClick?: () => void }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const flip = () => {
    if (window.matchMedia(REDUCED).matches) return;
    gsap.fromTo(ref.current!.querySelectorAll("[data-l]"), { rotateX: 0 }, { rotateX: 360, duration: 0.5, ease: "back.out(1.2)", stagger: 0.035, overwrite: true });
  };
  return (
    <Link ref={ref} href={href} onMouseEnter={flip} onFocus={flip} onClick={onClick} aria-label={label} className={cn("inline-flex perspective-[150px]", className)}>
      {/* literal spaces, never formatted whitespace, the bug that broke the saved reference page */}
      {Array.from(label).map((ch, i) => (
        <span key={i} data-l aria-hidden className="inline-block whitespace-pre backface-hidden [transform-origin:50%_50%_-0.6em]">
          {ch === " " ? " " : ch}
        </span>
      ))}
    </Link>
  );
}
