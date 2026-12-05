import { renderOg, ogSize } from "@/lib/og/render";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Komputy · IFRS 9 and IFRS 16, auditor-ready in days";

export default function Image() {
  return renderOg("Your IFRS numbers, auditor-ready in days.", "IFRS 9 · IFRS 16");
}
