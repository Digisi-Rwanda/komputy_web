import { BulletList } from "@/components/icons/nucleo/bullet-list";
import { Envelope } from "@/components/icons/nucleo/envelope";
import { LifeRing } from "@/components/icons/nucleo/life-ring";
import { Lock } from "@/components/icons/nucleo/lock";
import { Users } from "@/components/icons/nucleo/users";
import type { ComponentType, SVGProps } from "react";
import type { ProductId } from "./footer";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { variant?: "outline" | "fill" }>;

export type NavLinkItem = {
  icon: Icon;
  title: string;
  description?: string;
  href: string;
};

/** Product menu: the two live modules as cards with graphics. */
export const navProductCards: {
  product: ProductId;
  title: string;
  description: string;
  href: string;
  color: string;
  graphicsContainerClassName: string;
}[] = [
  {
    product: "ecl",
    title: "ECL (IFRS 9)",
    description: "Expected credit loss, signed off with evidence.",
    href: "/services/ecl",
    color: "#36D78F",
    graphicsContainerClassName: "px-5",
  },
  {
    product: "leases",
    title: "Lease Accounting (IFRS 16)",
    description: "Lease accounting that closes on time.",
    href: "/services/leases",
    color: "#818cf8",
    graphicsContainerClassName: "px-5",
  },
];

/** Product menu: modules in development, shown as wide cards with a "Soon" badge. */
export const navProductWideCards: { product: ProductId; title: string; description: string; href: string; badge: string }[] = [
  {
    product: "credit-score",
    title: "Credit Risk & Scoring",
    description: "Credit scorecards your risk committee can trust.",
    href: "/services/credit-score",
    badge: "Soon",
  },
  {
    product: "ifrs17",
    title: "IFRS 17",
    description: "Insurance contracts measured and reported.",
    href: "/services/ifrs17",
    badge: "Soon",
  },
];

export const navResources: NavLinkItem[] = [
  { icon: BulletList, title: "Updates", description: "Releases and product news", href: "/updates" },
  { icon: Lock, title: "Security", description: "How we protect your data", href: "/security" },
  { icon: LifeRing, title: "Help center", description: "Answers to your questions", href: "/help" },
  { icon: Users, title: "About", description: "Company, mission and team", href: "/about" },
  { icon: Envelope, title: "Contact", description: "Reach out to support or sales", href: "/contact" },
];

export const navResourceColumns = [
  { heading: "Product", titles: ["Updates", "Security"] },
  { heading: "Support", titles: ["Help center", "Contact"] },
  { heading: "Company", titles: ["About"] },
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
  menu?: "product" | "resources";
  mobileOnly?: boolean;
  childItems?: NavChildItem[];
};

export const navItems: NavItem[] = [
  {
    name: "Products",
    menu: "product",
    childItems: [...navProductCards, ...navProductWideCards],
  },
  { name: "Resources", menu: "resources", childItems: navResources },
  { name: "Customers", href: "/customers" },
  { name: "Pricing", href: "/pricing" },
  { name: "Enterprise", href: "/enterprise" },
];

export const navAuth = {
  homeHref: "/",
  login: { label: "Log in", href: "/sign-in" },
  signup: { label: "Start free trial", mobileLabel: "Free trial", href: "/sign-up" },
};
