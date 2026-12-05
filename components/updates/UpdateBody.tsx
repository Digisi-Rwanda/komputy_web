import type { UpdateBlock } from "@/lib/content/updates";

export function UpdateBody({ blocks }: { blocks: UpdateBlock[] }) {
  return (
    <div className="max-w-[70ch] space-y-5 text-[1.05rem] leading-relaxed text-ink-2">
      {blocks.map((b, i) =>
        b.type === "h2" ? (
          <h2 key={i} className="pt-4 font-display text-h3 text-ink">{b.text}</h2>
        ) : b.type === "list" ? (
          <ul key={i} className="space-y-2">
            {b.items.map((it) => (
              <li key={it} className="flex gap-3"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 bg-blue" />{it}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}
