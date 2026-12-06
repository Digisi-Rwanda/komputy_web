/** Highlighted words inside headings ("auditor-ready in days,"). */
export function Hl({ children, tone }: { children: React.ReactNode; tone?: "coral" }) {
  return <span className={tone === "coral" ? "text-coral" : "text-blue-soft"}>{children}</span>;
}
