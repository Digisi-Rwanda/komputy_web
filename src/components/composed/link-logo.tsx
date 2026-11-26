"use client";

import { GOOGLE_FAVICON_URL, cn } from "@/lib/utils";
import type { ComponentProps } from "react";
import { BlurImage } from "@/components/ui/blur-image";
import { Globe2 } from "@/components/icons/nucleo/globe2";

export function LinkLogo({
  apexDomain,
  className,
  imageProps,
}: {
  apexDomain?: string | null;
  className?: string;
  imageProps?: Partial<ComponentProps<typeof BlurImage>>;
}) {
  return apexDomain ? (
    <BlurImage
      src={`${GOOGLE_FAVICON_URL}${apexDomain}`}
      alt={apexDomain}
      className={cn("h-8 w-8 rounded-full sm:h-10 sm:w-10", className)}
      width={20}
      height={20}
      draggable={false}
      {...imageProps}
    />
  ) : (
    <div
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full bg-bg-subtle px-0 sm:h-10 sm:w-10",
        className,
      )}
    >
      <Globe2 className="h-4 w-4 text-content-default sm:h-5 sm:w-5" />
    </div>
  );
}
