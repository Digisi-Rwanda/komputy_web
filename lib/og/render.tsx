import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ogSize = { width: 1200, height: 630 };

/** House OG card: white sheet, hairline frame, eyebrow, big title, blue dot field. */
export async function renderOg(title: string, eyebrow = "Komputy") {
  const font = await readFile(join(process.cwd(), "lib/og/HALMatex-Regular.ttf"));
  const dots = Array.from({ length: 260 }, (_, i) => ({ x: 640 + ((i * 37) % 540), y: 380 + ((i * 53) % 230) - ((i * 37) % 540) * 0.25 }));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F6F7F9", padding: 28, fontFamily: "Matex" }}>
        <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fff", border: "1px solid #E4E7EC", padding: "64px 72px" }}>
          {dots.map((d, i) => (
            <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: 5, height: 5, background: "#2F5BEA", opacity: 0.25 + ((i * 7) % 10) / 14 }} />
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 14, color: "#2F5BEA", fontSize: 26, letterSpacing: 2, textTransform: "uppercase" }}>
            <div style={{ width: 16, height: 16, background: "#2F5BEA" }} />
            {eyebrow}
          </div>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 1, letterSpacing: -3, color: "#0B0C0E", maxWidth: 820 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#0B0C0E" }}>Komputy</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Matex", data: font, style: "normal", weight: 400 }] },
  );
}
