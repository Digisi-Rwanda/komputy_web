import type { LegalBlock } from "@/lib/content/legal";
import { cookieTable, cookieCategories } from "@/lib/content/legal";
import { subprocessors, subprocessorNotice } from "@/lib/content/subprocessors";
import { CookiePrefs } from "./CookiePrefs";

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div tabIndex={0} role="region" aria-label={`Table: ${head.join(", ")}`} className="overflow-x-auto border border-line-blue focus-visible:outline-2 focus-visible:outline-blue">
      <table className="w-full min-w-[32rem] border-collapse text-left text-[0.95rem]">
        <thead className="bg-wash font-mono text-[0.72rem] uppercase">
          <tr>{head.map((h) => <th key={h} scope="col" className="border-b border-line-blue px-4 py-3 font-normal">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-b-0">
              {r.map((c, j) => <td key={j} className="px-4 py-3 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const catLabel = (id: string) => cookieCategories.find((c) => c.id === id)?.label ?? id;

export function LegalBody({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <div className="space-y-5 text-[1.05rem] leading-relaxed text-ink-2">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return <p key={i} className="max-w-[70ch]">{b.text}</p>;
          case "list":
            return (
              <ul key={i} className="max-w-[70ch] space-y-2">
                {b.items.map((it) => <li key={it} className="flex gap-3"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 bg-blue" />{it}</li>)}
              </ul>
            );
          case "table":
            return <Table key={i} head={b.head} rows={b.rows} />;
          case "subprocessors":
            return (
              <div key={i} className="space-y-3">
                <Table head={["Provider", "Purpose", "Data", "Region"]} rows={subprocessors.map((s) => [s.provider, s.optional ? `${s.purpose}. ${s.optional}.` : s.purpose, s.data, s.region])} />
                <p className="text-[0.85rem] text-muted">{subprocessorNotice}</p>
              </div>
            );
          case "cookies":
            return (
              <div key={i} className="space-y-6">
                <Table head={["Cookie", "Category", "Purpose", "Duration"]} rows={cookieTable.map((c) => [<code key="n" className="font-mono text-[0.85rem]">{c.name}</code>, catLabel(c.category), c.purpose, c.duration])} />
                <CookiePrefs />
              </div>
            );
        }
      })}
    </div>
  );
}
