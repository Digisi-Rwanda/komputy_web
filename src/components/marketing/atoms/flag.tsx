import type { FlagCode } from "@/content/landing/products";
import { cn } from "@/lib/utils";



const NAMES: Record<FlagCode, string> = {
  rw: "Rwanda",
  ke: "Kenya",
  ug: "Uganda",
  tz: "Tanzania",
  us: "United States",
};

/** Round country flag from `public/flags` (flag-icons, MIT), with a hairline ring so light flags keep their edge. */
export function Flag({
  code,
  className,
}: {
  code: FlagCode;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 1 KB static SVGs, next/image adds nothing here
    <img
      src={`/flags/${code}.svg`}
      alt={NAMES[code]}
      width={20}
      height={20}
      loading="lazy"
      className={cn(
        "size-5 shrink-0 rounded-full object-cover ring-1 ring-navy-900/10",
        className,
      )}
    />
  );
}
