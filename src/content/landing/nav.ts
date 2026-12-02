export type NavItem = { name: string; href: string };

export const navItems: NavItem[] = [
  { name: "Pricing", href: "/pricing" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export const navAuth = {
  homeHref: "/",
  login: { label: "Log in", href: "/sign-in" },
  signup: { label: "Start free trial", mobileLabel: "Free trial", href: "/sign-up" },
};
