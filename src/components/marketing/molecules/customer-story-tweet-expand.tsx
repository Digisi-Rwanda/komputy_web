"use client";

import { useEffect, useRef, type ReactNode } from "react";

const CLAMP = ["max-h-[5.5em]", "text-clip"];
const MASK = "[mask-image:linear-gradient(to_bottom,black_60%,transparent)]";
const BUTTON =
  "mb-2 text-sm font-medium text-neutral-900 transition-colors hover:text-neutral-600";

/**
 * Wraps static tweet-embed HTML and adds the live "Show more / Show less" toggle to every tweet
 * whose text overflows its 5.5em clamp (fade mask + animated height, like the site's tweet card).
 */
export function TweetExpand({
  as: Tag = "div",
  className,
  children,
}: {
  as?: "div" | "article";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const cleanups: (() => void)[] = [];
    // Re-scan when markup is (re)inserted, e.g. slide HTML replaced after hydration.
    const scan = () =>
      root
      .querySelectorAll<HTMLElement>(".max-h-\\[5\\.5em\\]")
      .forEach((text) => {
        const box = text.parentElement?.parentElement; // .overflow-hidden.mb-2.mt-4
        if (!box || box.nextElementSibling?.hasAttribute("data-tweet-toggle"))
          return;
        const button = document.createElement("button");
        button.type = "button";
        button.className = BUTTON;
        button.setAttribute("data-tweet-toggle", "");
        button.hidden = true;
        box.after(button);
        let open = false;
        const sync = () => {
          const overflows = !open && text.scrollHeight > text.clientHeight + 1;
          text.classList.toggle(MASK, overflows);
          if (!open) button.hidden = !overflows;
          button.textContent = open ? "Show less" : "Show more";
          button.setAttribute("aria-expanded", String(open));
        };
        const toggle = () => {
          const from = box.offsetHeight;
          open = !open;
          CLAMP.forEach((c) => text.classList.toggle(c, !open));
          sync();
          const to = box.offsetHeight;
          box.animate([{ height: `${from}px` }, { height: `${to}px` }], {
            duration: 200,
            easing: "ease-out",
          });
        };
        button.addEventListener("click", toggle);
        const ro = new ResizeObserver(sync);
        ro.observe(text);
        sync();
        cleanups.push(() => {
          ro.disconnect();
          button.remove();
        });
      });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      cleanups.forEach((c) => c());
    };
  }, []);
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
