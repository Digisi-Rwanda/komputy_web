import { DATA, SUPPORT_FLOW } from "@/data/security";
import { PLANS } from "@/data/pricing";

export type EnterpriseLink = { label: string; href: string; target?: string };
/** One row of a feature card graphic: monogram tile, label, status badge. */
export type EnterpriseGraphicRow = { initials: string; label: string; badge: string };
export type EnterpriseFeature = { title: string; description: string; cta: EnterpriseLink; rows?: EnterpriseGraphicRow[] };
export type EnterpriseFeatureSection = { title: string; description: string; features: EnterpriseFeature[] };

const enterprisePlan = PLANS.find((p) => p.id === "enterprise");

export const enterpriseHero = {
  badge: "Komputy Enterprise",
  title: "Komputy for banks and financial groups",
  description:
    "Run IFRS 9 ECL and IFRS 16 leases for every entity in your group, with the controls your auditors and regulators expect.",
  primaryCta: { label: "Book a demo", href: "#contact" } as EnterpriseLink,
  secondaryCta: { label: "See pricing", href: "/pricing" } as EnterpriseLink,
  // shortcut: placeholder group entities, replace with real customer data before launch
  panel: {
    title: "Group workspace",
    caption: "Q3 2026 close",
    rows: [
      { initials: "KC", label: "Kivu Commercial Bank", detail: "ECL run signed off", badge: "Approved" },
      { initials: "NL", label: "Northgate Leasing", detail: "Lease journals posted", badge: "Approved" },
      { initials: "LM", label: "Lakeshore Microfinance", detail: "Awaiting checker", badge: "In review" },
      { initials: "KI", label: "Kivu Insurance", detail: "IFRS 17 early access", badge: "Preview" },
    ],
  },
};
export type EnterpriseHeroContent = typeof enterpriseHero;

export type EnterpriseLogo = { name: string; href: string; caseStudy?: boolean };
// shortcut: placeholder institutions rendered as wordmarks, replace with real customer logos before launch
export const enterpriseLogoWall: {
  tagline: string;
  viewAll: EnterpriseLink;
  caseStudyLabel: string;
  /** 12 logos: md shows all; mobile shows the first 6 (2x3), the rest sit hidden underneath. */
  logos: EnterpriseLogo[];
} = {
  tagline: "Trusted by finance and risk teams across banks, lessors and microfinance groups.",
  viewAll: { label: "View all", href: "/customers" },
  caseStudyLabel: "Case study",
  logos: [
    "Kivu Commercial Bank", "Northgate Leasing", "Lakeshore Microfinance", "Highland Savings", "Volcano Credit Union",
    "Akagera Finance", "Nyungwe Leasing", "Rubavu Trust Bank", "Muhazi Microfinance", "Equator Capital",
    "Karisimbi Bank", "Savanna Lease Group",
  ].map((name, i) => ({
    name,
    href: i < 3 ? `/customers/${name.toLowerCase().replace(/ /g, "-")}` : "/customers",
    caseStudy: i < 3 || undefined,
  })),
};
export type EnterpriseLogoWallContent = typeof enterpriseLogoWall;

export type EnterpriseTestimonialContent = {
  quote: string;
  company: string;
  name: string;
  role: string;
  initials: string;
  story: EnterpriseLink;
};
// shortcut: placeholder testimonials, replace with real customer quotes before launch
export const enterpriseTestimonials = {
  kivu: {
    quote: "We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.",
    company: "Kivu Commercial Bank",
    name: "Grace Mukamana",
    role: "Head of Credit Risk",
    initials: "GM",
    story: { label: "Read the story", href: "/customers/kivu-commercial-bank" },
  },
  northgate: {
    quote: "Lease journals finally match the GL on the first try.",
    company: "Northgate Leasing",
    name: "Samuel Okello",
    role: "Financial Controller",
    initials: "SO",
    story: { label: "Read the story", href: "/customers/northgate-leasing" },
  },
  lakeshore: {
    quote: "Sign off is a click, and the evidence is already there.",
    company: "Lakeshore Microfinance",
    name: "Jean Habimana",
    role: "Internal Audit",
    initials: "JH",
    story: { label: "Read the story", href: "/customers/lakeshore-microfinance" },
  },
} satisfies Record<string, EnterpriseTestimonialContent>;

export const enterpriseScale: EnterpriseFeatureSection = {
  title: "Built for groups with many entities",
  description: enterprisePlan
    ? `${enterprisePlan.tagline}: ${enterprisePlan.features.join(", ")}.`
    : "All services, your terms.",
  features: [
    {
      title: "Every entity, one workspace",
      description: "Run each bank, lessor or subsidiary separately, then roll results up for the group close.",
      cta: { label: "See pricing", href: "/pricing" },
      rows: [
        { initials: "KC", label: "Kivu Commercial Bank", badge: "Entity" },
        { initials: "NL", label: "Northgate Leasing", badge: "Entity" },
        { initials: "LM", label: "Lakeshore Microfinance", badge: "Entity" },
        { initials: "GR", label: "Group consolidation", badge: "Group" },
      ],
    },
    {
      title: "All services included",
      description: "IFRS 9 ECL and IFRS 16 leases live today, with early access to Credit Risk and Scoring and IFRS 17.",
      cta: { label: "Explore ECL", href: "/services/ecl" },
      rows: [
        { initials: "E", label: "Expected Credit Loss (IFRS 9)", badge: "Live" },
        { initials: "L", label: "Lease Accounting (IFRS 16)", badge: "Live" },
        { initials: "C", label: "Credit Risk and Scoring", badge: "Early access" },
        { initials: "I", label: "IFRS 17 Insurance Contracts", badge: "Early access" },
      ],
    },
    {
      title: "SSO and custom roles",
      description: "Sign in with your identity provider and give makers, checkers and auditors exactly the access they need.",
      cta: { label: "Read security", href: "/security" },
      rows: [
        { initials: "AD", label: "Admin", badge: "Owner" },
        { initials: "MK", label: "Maker", badge: "Prepare" },
        { initials: "CH", label: "Checker", badge: "Approve" },
        { initials: "AU", label: "Auditor", badge: "View" },
      ],
    },
    {
      title: "SLA and a dedicated manager",
      description: "A contracted SLA and one named person who knows your portfolio, your methodology and your close calendar.",
      cta: { label: "Talk to us", href: enterprisePlan?.cta.href ?? "/contact" },
    },
  ],
};

export type EnterpriseStat = { label: string; value: number; format?: Intl.NumberFormatOptions };
export const enterpriseAttribution = {
  title: "Data residency you choose",
  description: `${DATA[0][1]} ${DATA[1][1]}`,
  cta: { label: "Read security", href: "/security" } as EnterpriseLink,
  // Facts from src/data/security.ts (audit retention, backups, max support session).
  stats: [
    { label: "Years of audit log retention", value: 7 },
    { label: "Days of encrypted backups", value: 30 },
    { label: "Hours max support session", value: 2 },
  ] as EnterpriseStat[],
  /** Counter duration in ms. */
  duration: 1000,
  globe: {
    markerColor: [0.078, 0.722, 0.651] as [number, number, number],
    markerSize: 0.05,
    // Frankfurt (default region) and Kigali (home office).
    markers: [
      [50.1109, 8.6821],
      [-1.9441, 30.0619],
    ] as [number, number][],
  },
};
export type EnterpriseAttributionContent = typeof enterpriseAttribution;

export const enterpriseRewards: EnterpriseFeatureSection = {
  title: "Controls your auditors expect",
  description: "Every number is traceable to its inputs, every approval is recorded, and nobody sees your data without your say.",
  features: [
    {
      title: "Support access only with your consent",
      description: "Our team can't see your results. Support access needs your admin's approval, is time limited and fully logged.",
      cta: { label: "Learn more", href: "/security" },
      rows: SUPPORT_FLOW.map((s, i) => ({ initials: String(i + 1), label: s.title, badge: ["Max 2 h", "You decide", "Live", "Logged"][i] })),
    },
    {
      title: "Maker and checker",
      description: "Runs are prepared by one person and approved by another, with comments and evidence kept on the run.",
      cta: { label: "Learn more", href: "/services/ecl" },
      rows: [
        { initials: "MK", label: "Q3 2026 ECL run prepared", badge: "Maker" },
        { initials: "CH", label: "Overlays reviewed", badge: "Checker" },
        { initials: "CH", label: "Run signed off", badge: "Approved" },
        { initials: "PL", label: "Period locked", badge: "Locked" },
      ],
    },
    {
      title: "Reproducible runs",
      description: "Inputs hashed and engine versions pinned on every run, so any result can be produced again exactly.",
      cta: { label: "Learn more", href: "/security" },
      rows: [
        { initials: "IN", label: "Loan tape", badge: "sha256 9f2c" },
        { initials: "MV", label: "Macro scenarios", badge: "sha256 41ab" },
        { initials: "EN", label: "Engine", badge: "v1.3.0 pinned" },
        { initials: "RE", label: "Rerun result", badge: "Identical" },
      ],
    },
  ],
};

// shortcut: placeholder implementation team, replace with real team members before launch
export const enterpriseTeam: EnterpriseFeatureSection = {
  title: "An implementation and support team on your side",
  description: "From first data load to your first audited close, the same people work with you.",
  features: [
    {
      title: "Implementation lead",
      description: "Plans the rollout across entities and keeps it on your close calendar.",
      cta: { label: "Book a demo", href: "#contact" },
      rows: [
        { initials: "AN", label: "Aline N.", badge: "Implementation" },
        { initials: "PK", label: "Patrick K.", badge: "Data" },
      ],
    },
    {
      title: "Methodology review",
      description: "Credit risk specialists review staging, PD, LGD and overlays with your team.",
      cta: { label: "Explore ECL", href: "/services/ecl" },
      rows: [
        { initials: "DM", label: "Diane M.", badge: "Credit risk" },
        { initials: "OB", label: "Olivier B.", badge: "IFRS 16" },
      ],
    },
    {
      title: "Data migration",
      description: "We map your loan tapes and lease registers from Excel, SAP, Oracle or Sage.",
      cta: { label: "Talk to us", href: "/contact" },
      rows: [
        { initials: "XL", label: "Excel workbooks", badge: "Mapped" },
        { initials: "GL", label: "General ledger export", badge: "Mapped" },
      ],
    },
    {
      title: "Training",
      description: "Hands on sessions for makers, checkers and auditors, in plain English.",
      cta: { label: "Talk to us", href: "/contact" },
      rows: [
        { initials: "MK", label: "Makers", badge: "Session 1" },
        { initials: "CH", label: "Checkers and audit", badge: "Session 2" },
      ],
    },
    {
      title: "Dedicated support",
      description: "A named manager, priority support and a contracted SLA.",
      cta: { label: "See pricing", href: "/pricing" },
      rows: [
        { initials: "SM", label: "Sandrine M.", badge: "Your manager" },
        { initials: "SL", label: "Response time", badge: "Per SLA" },
      ],
    },
  ],
};

export const enterpriseCta = {
  title: "Book a demo",
  description:
    "See Komputy on a portfolio like yours. We'll walk through your entities, services and timeline, and agree a package with you.",
  form: {
    emailLabel: "Work email ",
    emailPlaceholder: "name@yourbank.com",
    emailError: "Please enter a valid work email to continue",
    nameLabel: "Your name ",
    namePlaceholder: "Grace Mukamana",
    companyLabel: "Institution ",
    companyPlaceholder: "Kivu Commercial Bank",
    countryLabel: "Country ",
    countryPlaceholder: "Rwanda",
    productsLabel: "Which services are you interested in? ",
    products: ["Expected Credit Loss (IFRS 9)", "Lease Accounting (IFRS 16)", "Credit Risk and Scoring", "IFRS 17 Insurance Contracts"],
    portfolio: {
      label: "Portfolio size (loans or leases) ",
      placeholder: "Select a range...",
      options: ["Below 5,000", "5,000 to 50,000", "50,000 to 500,000", "Above 500,000"],
    },
    commentsLabel: "How can we help? ",
    commentsPlaceholder: "Tell us about your entities, reporting dates and current tools",
    submitLabel: "Book a demo",
    sendingLabel: "Sending...",
    hint: "All fields are required",
    success: ["Thank you for reaching out! ", " We'll get back to you as soon as possible."],
    /** Personal / disposable email domains rejected as "work email". */
    blockedDomains: ["gmail.com","gmail.co","googlemail.com","ymail.com","icloud.com","aol.com","comcast.net","verizon.net","att.net","me.com","msn.com","web.de","atomicmail.io","protonmail.com","proton.me","pm.me","passinbox.com","passmail.net","163.com","126.com","duck.com","qq.com","zoho.com","fastmail.com","tutanota.com","tuta.com","privaterelay.appleid.com","qyver.online","vk.com","tutamail.com","simplelogin.com","volny.cz","naver.com","yeah.net","example.com","wp.pl","seznam.cz","myyahoo.com","mail.com","mail.ru","email.cz","email.de","t-online.de","sina.com","foxmail.com","ukr.net","otona.uk","instaddr.ch","t-mail.asia"],
  },
};
export type EnterpriseCtaContent = typeof enterpriseCta;
export type EnterpriseContactFormContent = EnterpriseCtaContent["form"];

