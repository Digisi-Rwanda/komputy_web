import { Monogram, Wordmark } from "@/components/marketing/molecules/institution-mark";
import type { FeaturedStory } from "@/content/pages/customers";
import { cn } from "@/lib/utils";
import type { CSSProperties, MouseEvent } from "react";

/** Accordion card: expanded shows colour cover + title, collapsed shows a narrow strip with the institution monogram. */
export function FeaturedStoryCard({
  story: s,
  expanded,
  distance = 1,
  onExpand,
  onInteract,
}: {
  story: FeaturedStory;
  expanded: boolean;
  distance?: number;
  onExpand?: () => void;
  onInteract?: () => void;
}) {
  return (
    <a
      href={s.href}
      aria-expanded={expanded}
      onMouseEnter={onInteract}
      onClick={(e: MouseEvent) => {
        onInteract?.();
        if (!expanded && onExpand) {
          e.preventDefault();
          onExpand();
        }
      }}
      className={cn(
        "group relative isolate block h-full shrink-0 overflow-hidden rounded-xl bg-neutral-900 text-left text-white",
        "transition-[flex-grow,flex-basis] duration-500 ease-[cubic-bezier(0.215,0.61,0.355,1)]",
        expanded
          ? "grow basis-0"
          : "grow-0 basis-[var(--minimized-basis)] hover:basis-44",
      )}
      style={
        {
          "--minimized-basis": `${Math.max(144 - 16 * (distance - 1), 96)}px`,
        } as CSSProperties
      }
    >
      {/* Colour cover with an oversized monogram in place of a photo. */}
      <div aria-hidden className={cn(s.gradientClassName, "absolute inset-0 flex items-center justify-center")}>
        <Monogram name={s.name} className="size-40 rounded-3xl bg-white/10 text-6xl text-white/30" />
      </div>
      <div
        className={cn(
          "absolute inset-0 opacity-0 transition-opacity duration-500",
          expanded && "opacity-100",
        )}
      >
        <div
          className={cn(
            s.gradientClassName,
            "absolute inset-0 [mask-image:linear-gradient(transparent_50%,black)]",
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/0" />
      </div>
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/60 to-black/0 opacity-100 transition-opacity duration-500",
          expanded && "opacity-0",
        )}
      />
      <div
        className={cn(
          "absolute left-6 top-6 h-6 sm:h-7",
          "translate-y-2 opacity-0 transition-[opacity,transform] duration-300 ease-out motion-reduce:translate-y-0",
          expanded && "translate-y-0 opacity-100 delay-200",
        )}
      >
        <Wordmark name={s.name} className="text-white" markClassName="bg-white text-neutral-900" />
      </div>
      <div
        className={cn(
          "absolute inset-x-0 bottom-6 flex justify-center opacity-100 transition-opacity delay-200 duration-300",
          expanded && "opacity-0 delay-0",
        )}
      >
        <Monogram name={s.name} className="bg-white text-neutral-900" />
      </div>
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 p-6 md:min-w-[28rem]",
          "translate-y-2 opacity-0 transition-[opacity,transform] duration-200 ease-out motion-reduce:translate-y-0",
          expanded && "translate-y-0 opacity-100 delay-300 duration-300",
        )}
      >
        <h3 className="max-w-md text-balance text-base font-medium sm:text-lg">
          {s.title}
        </h3>
        <span className="mt-4 inline-flex h-8 items-center rounded-lg bg-white px-3 text-sm font-medium text-neutral-900 transition-colors duration-100 group-hover:bg-neutral-100">
          Read story
        </span>
      </div>
    </a>
  );
}
