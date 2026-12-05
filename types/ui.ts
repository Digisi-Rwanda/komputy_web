import type { ComponentType, SVGProps } from "react";

export type Tone = "neutral" | "positive" | "warning" | "negative" | "info";
export type Size = "sm" | "md" | "lg";
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  badge?: string;
  /** Panel group label (sidebar eyebrow) for child items. */
  group?: string;
  children?: NavItem[];
}
export type IconName = string;
