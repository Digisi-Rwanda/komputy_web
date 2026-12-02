import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * Laptop drawn in CSS around live content (no image): aluminium edged lid, thin bezel with camera, 16:10 screen with a
 * soft glare, metal base with a thumb notch and a contact shadow. `tilt` turns it gently in 3D from `lg` up and eases
 * toward flat on hover (motion-safe only). The screen is a size container, so its content can scale with `cqw` units.
 */
export function LaptopFrame({
  children,
  tilt,
  className,
}: {
  children: ReactNode;
  tilt?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group/laptop [perspective:2400px]", className)}>
      <div
        className={cn(
          "relative [transform-style:preserve-3d]",
          tilt &&
            "lg:[transform:rotateY(-10deg)_rotateX(4deg)] lg:motion-safe:transition-transform lg:motion-safe:duration-700 lg:motion-safe:ease-out lg:motion-safe:group-hover/laptop:[transform:rotateY(-6deg)_rotateX(2deg)]",
        )}
      >
        {/* Lid: aluminium rim around a black bezel */}
        <div className="relative rounded-[12px] bg-gradient-to-b from-navy-200 to-navy-400 p-px shadow-[0_50px_90px_-40px_rgba(8,36,64,0.55),0_24px_40px_-24px_rgba(8,36,64,0.35)] sm:rounded-[18px]">
          <div className="relative rounded-[11px] bg-[#0A0F14] p-[1.2%] pt-[2%] sm:rounded-[17px]">
            <span className="absolute left-1/2 top-[0.7%] flex size-1.5 -translate-x-1/2 items-center justify-center rounded-full bg-[#1C2630] sm:size-2">
              <span className="size-0.5 rounded-full bg-[#3B5266] sm:size-1" />
            </span>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-pure-white [container-type:inline-size] sm:rounded-[5px]">
              {children}
              {/* Glare */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_55%,rgba(255,255,255,0.10)_55%,rgba(255,255,255,0.02)_75%,transparent_75%)]"
              />
            </div>
          </div>
        </div>
        {/* Base */}
        <div className="relative -mx-[7%] h-2.5 rounded-b-[14px] rounded-t-[3px] bg-gradient-to-b from-navy-100 via-navy-200 to-navy-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:h-3.5 sm:rounded-b-[22px]">
          <span className="absolute left-1/2 top-0 h-1 w-[15%] -translate-x-1/2 rounded-b-lg bg-navy-300/80 sm:h-1.5" />
        </div>
        {/* Contact shadow on the floor */}
        <div
          aria-hidden
          className="mx-auto -mt-1 h-4 w-[96%] rounded-[50%] bg-navy-900/25 blur-md"
        />
      </div>
    </div>
  );
}
