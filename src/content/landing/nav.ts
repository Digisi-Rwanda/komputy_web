import { BulletList } from "@/components/icons/nucleo/bullet-list";
import { Lock } from "@/components/icons/nucleo/lock";
import type { ComponentType, SVGProps } from "react";
import type { ProductId } from "./footer";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { variant?: "outline" | "fill" }>;

export type NavLinkItem = {
  icon: Icon;
  title: string;
  description?: string;
  href: string;
};

export const navResources: NavLinkItem[] = [
  { icon: BulletList, title: "Updates", description: "Releases and product news", href: "/updates" },
  { icon: Lock, title: "Security", description: "How we protect your data", href: "/security" },
];

export type NavChildItem = {
  title: string;
  description?: string;
  href: string;
  icon?: Icon;
  product?: ProductId;
  badge?: string;
};
export type NavItem = {
  name: string;
  href?: string;
  /** Which desktop dropdown to render. */
  menu?: "resources";
  mobileOnly?: boolean;
  childItems?: NavChildItem[];
};

export const navItems: NavItem[] = [
  { name: "Products", href: "/#products" },
  { name: "Pricing", href: "/pricing" },
  { name: "Enterprise", href: "/enterprise" },
  { name: "Resources", menu: "resources", childItems: navResources },
  { name: "About", href: "/about" },
  { name: "Help", href: "/help" },
  { name: "Contact", href: "/contact" },
];

export const navAuth = {
  homeHref: "/",
  login: { label: "Log in", href: "/sign-in" },
  signup: { label: "Start free trial", mobileLabel: "Free trial", href: "/sign-up" },
};
