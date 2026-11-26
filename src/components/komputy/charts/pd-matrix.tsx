import { cn } from "@/lib/utils";

/** PD transition matrix heat table: brand tint scales with probability; diagonal outlined. */
export function PdMatrix({
  rows,
  cols,
  values,
  caption = "PD transition matrix",
  format = (v: number) => v.toFixed(4),
}: {
  rows: string[];
  cols: string[];
  values: number[][];
  caption?: string;
  format?: (v: number) => string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] border-separate border-spacing-1 font-mono text-sm tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="p-2">
              <span className="sr-only">From</span>
            </th>
            {cols.map((c) => (
              <th
                key={c}
                scope="col"
                className="p-2 text-center text-xs font-medium text-content-subtle"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r}>
              <th
                scope="row"
                className="p-2 text-left text-xs font-medium text-content-subtle"
              >
                {r}
              </th>
              {values[i].map((v, j) => {
                const a = Math.sqrt(v);
                return (
                  <td
                    key={j}
                    className={cn(
                      "rounded-md p-3 text-center",
                      i === j && "ring-1 ring-brand-500",
                      a > 0.6 ? "text-white" : "text-content-emphasis",
                    )}
                    style={{
                      backgroundColor: `rgb(124 58 237 / ${(0.06 + a * 0.84).toFixed(2)})`,
                    }}
                  >
                    {format(v)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
