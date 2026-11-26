export const heroContent = {
  badge: { label: "IFRS 9 and IFRS 16 live", cta: "See updates", href: "/updates" },
  title: "More time for impact. Less time on complexity.",
  description:
    "Automate complex calculations, simplify reporting and manage key financial processes in one secure platform.",
  primaryCta: { label: "Start free trial", href: "/sign-up" },
  secondaryCta: { label: "Book a demo", href: "/contact?topic=demo" },
};

export type HeroContent = typeof heroContent;

/** Trust row under the hero (old Komputy trust strip). */
export const trustItems = [
  { icon: "file", label: "IFRS 9" },
  { icon: "file", label: "IFRS 16" },
  { icon: "security", label: "MFA & ready for SSO" },
  { icon: "layers", label: "Data isolated per workspace" },
  { icon: "refresh", label: "Reproducible runs" },
  { icon: "audit", label: "Audit trail" },
] as const;
