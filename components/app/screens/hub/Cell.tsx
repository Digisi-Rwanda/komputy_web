import { cn } from "@/lib/cn";

/** Sharp grid cell (plain hairlines, no corner marks). Put cells in a `border-t border-l border-line` grid. */
export function Cell({
  className,
  children,
  as: As = "section",
  ...rest
}: { as?: "section" | "div" } & React.HTMLAttributes<HTMLElement>) {
  return (
    <As
      {...rest}
      className={cn(
        "relative border-r border-b border-line bg-white p-5 lg:p-6",
        className,
      )}
    >
      {children}
    </As>
  );
}

export const Grid = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={cn("grid border-t border-l border-line", className)}>
    {children}
  </div>
);

/** "Thursday 3 December 2026" from an ISO day, server-side so it never mismatches on hydrate. */
export const longDate = (iso: string, weekday = true) =>
  new Date(iso)
    .toLocaleDateString("en-GB", {
      ...(weekday && { weekday: "long" }),
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
    .replace(",", "");
