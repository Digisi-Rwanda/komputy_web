import { Fragment } from "react";
import type { RichSegment } from "@/content/pages/pricing";

/** Renders inline rich-text segments (bold / link) from content files. */
export function RichText({ segments, linkClassName }: { segments: RichSegment[]; linkClassName?: string }) {
  return (
    <>
      {segments.map((s, i) => {
        const text = s.strong ? <strong>{s.text}</strong> : s.text;
        return s.href ? (
          <a key={i} {...(/^https?:/.test(s.href) && { target: "_blank", rel: "noreferrer" })} className={linkClassName} href={s.href}>
            {text}
          </a>
        ) : (
          <Fragment key={i}>{text}</Fragment>
        );
      })}
    </>
  );
}
