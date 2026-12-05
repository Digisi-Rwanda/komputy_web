import type { LucideIcon } from "lucide-react";
import { IconBox } from "@/components/atoms/IconBox";

export function FeatureItem({ icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex flex-col gap-5">
      <IconBox icon={icon} />
      <div>
        <h3 className="font-display text-h3">{title}</h3>
        <p className="mt-2 font-mono text-[0.78rem] leading-relaxed text-ink-2">{text}</p>
      </div>
    </div>
  );
}
