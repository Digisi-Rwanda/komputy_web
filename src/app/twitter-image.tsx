import { join } from "node:path";
import { readFileSync } from "node:fs";
import { ImageResponse } from "next/og";

// Share card for every page (WhatsApp, LinkedIn, Slack, X): the Komputy emblem, name and promise on the brand mint.
export const alt = "Komputy · More time for impact. Less time on complexity.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const mark = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "src/app/icon.svg")).toString("base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "linear-gradient(135deg, #0B2D4D 0%, #082440 60%, #0F4A5A 100%)", color: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          { }
          <img src={mark} width={96} height={96} alt="" />
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -2 }}>Komputy</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 3, color: "#5FD8C9" }}>FINANCIAL OPERATIONS, SIMPLIFIED</div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2, maxWidth: 1000 }}>More time for impact. Less time on complexity.</div>
          <div style={{ fontSize: 30, color: "#DCE7EF" }}>IFRS 9, IFRS 16, credit scoring and IFRS 17 in one secure platform.</div>
        </div>
        <div style={{ fontSize: 26, color: "#BCCBD8" }}>komputy.com · Powered by FSC (Rwanda) Limited</div>
      </div>
    ),
    size,
  );
}
