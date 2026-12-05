import { RegMark } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import type { Head } from "@/lib/content/products/types";
import { cn } from "@/lib/cn";

/** Renders a [before, highlight, after] heading tuple. */
export function H({ h }: { h: Head }) {
  return (
    <>
      {h[0]}
      <Hl>{h[1]}</Hl>
      {h[2]}
    </>
  );
}

/** CSS laptop frame around a real-HTML product screen (same frame as LaptopDashboard). */
export function Laptop({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full" role="img" aria-label={label}>
      <div className="rounded-t-[14px] border border-[#1b1d22] bg-[#0e0f12] p-[1.6%] pb-[2.2%] shadow-[0_30px_60px_-30px_rgb(10_20_51/0.45)]">
        <div className="flex aspect-[16/10] overflow-hidden rounded-[3px] bg-white text-[clamp(6px,0.68vw,10.5px)] text-ink">
          {children}
        </div>
      </div>
      <div className="relative -mx-[6%] h-[1.1vw] min-h-2 rounded-b-[10px] bg-gradient-to-b from-[#d9dce1] to-[#a9adb4]">
        <span className="absolute top-0 left-1/2 h-1/2 w-[14%] -translate-x-1/2 rounded-b-md bg-[#c2c5cb]" />
      </div>
    </div>
  );
}

/** App sidebar used inside the laptop screens. */
export function AppSide({
  items,
  active,
}: {
  items: string[];
  active: string;
}) {
  return (
    <aside className="flex w-[15%] flex-col gap-[0.3em] border-r border-line bg-gutter px-[0.8em] py-[1em]">
      {items.map((x) => (
        <span
          key={x}
          className={cn(
            "px-[0.5em] py-[0.55em]",
            x === active && "border-l-2 border-blue bg-wash text-blue",
          )}
        >
          {x}
        </span>
      ))}
    </aside>
  );
}

/** White UI panel with + marks on its corners (feature panels, report thumbnails). */
export function Panel({
  title,
  aside,
  children,
  className,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col border border-line bg-white",
        className,
      )}
    >
      <RegMark className="-top-1.5 -left-1.5" />
      <RegMark className="-top-1.5 -right-1.5" />
      <RegMark className="-bottom-1.5 -left-1.5" />
      <RegMark className="-right-1.5 -bottom-1.5" />
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <p className="font-display text-[1.05rem] tracking-tight">{title}</p>
        {aside}
      </div>
      <div className="flex-1 p-5">{children}</div>
    </div>
  );
}

/** Compact data table drawn in HTML; first row is the header. */
export function MiniTable({
  rows,
  className,
  hl,
}: {
  rows: (string | React.ReactNode)[][];
  className?: string;
  hl?: number;
}) {
  const [head, ...body] = rows;
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-left text-[0.78rem]">
        <thead>
          <tr className="bg-wash">
            {head.map((c, i) => (
              <th
                key={i}
                scope="col"
                className="border border-line px-2.5 py-2 font-normal text-ink"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((r, i) => (
            <tr key={i} className={cn(hl === i && "bg-wash")}>
              {r.map((c, j) => (
                <td
                  key={j}
                  className={cn(
                    "border border-line px-2.5 py-2 whitespace-nowrap text-ink-2",
                    j > 0 && "font-mono text-[0.72rem]",
                  )}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Horizontal bars, values in percent of the track. */
export function Bars({
  rows,
}: {
  rows: readonly (readonly [string, number])[];
}) {
  return (
    <ul className="flex flex-col gap-3.5">
      {rows.map(([n, v]) => (
        <li
          key={n}
          className="grid grid-cols-[5.5rem_1fr] items-center gap-3 font-mono text-[0.75rem] text-ink-2"
        >
          {n}
          <span className="h-3 bg-wash">
            <span className="block h-full bg-blue" style={{ width: `${v}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
