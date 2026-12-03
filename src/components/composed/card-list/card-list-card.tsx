"use client";

import { cn, isClickOnInteractiveChild } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CardListContext } from "@/components/composed/card-list/card-list";

const cardListCardVariants = cva(
  "w-full group/card border-border-subtle bg-bg-default",
  {
    variants: {
      variant: {
        compact:
          "first-of-type:rounded-t-[20px] last-of-type:rounded-b-[20px] first-of-type:border-t border-b border-x data-[hover-state-enabled=true]:hover:bg-bg-muted transition-colors",
        loose:
          "border-0 rounded-[20px] ring-1 ring-navy-900/5 shadow-card transition-shadow motion-reduce:transition-none data-[hover-state-enabled=true]:hover:shadow-card-hover",
      },
    },
  },
);

const cardListCardInnerClassName = "w-full py-2.5 px-4";

export const CardContext = createContext<{
  hovered: boolean;
}>({ hovered: false });

export function CardListCard({
  outerClassName,
  innerClassName,
  children,
  onClick,
  onAuxClick,
  hoverStateEnabled = true,
  banner,
}: PropsWithChildren<{
  outerClassName?: string;
  innerClassName?: string;
  onClick?: (e: React.MouseEvent) => void;
  onAuxClick?: (e: React.MouseEvent) => void;
  hoverStateEnabled?: boolean;
  banner?: React.ReactNode;
}>) {
  const { variant } = useContext(CardListContext);

  const ref = useRef<HTMLLIElement>(null);

  const [hovered, setHovered] = useState(false);

  // Detect when the card loses hover without an onPointerLeave (e.g. from a modal covering the element)
  useEffect(() => {
    if (!hovered || !ref.current) return;

    // Check every second while the card is expected to still be hovered
    const interval = setInterval(() => {
      if (ref.current?.matches(":hover") === false) setHovered(false);
    }, 1000);

    return () => clearInterval(interval);
  }, [hovered]);

  const isCardClick = (e: React.MouseEvent) => {
    const existingModalBackdrop = document.getElementById("modal-backdrop");

    // Don't trigger onClick if there's already an open modal
    if (existingModalBackdrop) return false;

    // Don't trigger onClick if an interactive child is clicked
    if (isClickOnInteractiveChild(e)) return false;

    return true;
  };

  return (
    <li
      ref={ref}
      className={cn(cardListCardVariants({ variant }), outerClassName)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      data-hover-state-enabled={hoverStateEnabled}
    >
      {banner}
      <div
        className={cn(
          cardListCardInnerClassName,
          onClick &&
            "cursor-pointer rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-emphasis",
          innerClassName,
        )}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === "Enter" && e.target === e.currentTarget)
                  onClick(e as unknown as React.MouseEvent);
              }
            : undefined
        }
        onClick={
          onClick
            ? (e) => {
                if (isCardClick(e)) onClick(e);
              }
            : undefined
        }
        onAuxClick={
          onAuxClick
            ? (e) => {
                if (isCardClick(e)) onAuxClick(e);
              }
            : undefined
        }
      >
        <CardContext.Provider value={{ hovered }}>
          {children}
        </CardContext.Provider>
      </div>
    </li>
  );
}
