import { hero } from "@/data/content";

/** Placeholder tile in place of a photo: a label on a soft panel (no photos of real people). */
export type AboutHeroPhoto = { label: string; alt: string };
export type AboutTimelineItem = {
  href: string;
  /** Shows the year pill before this entry. */
  year?: string;
  /** Short label shown on the placeholder card. */
  tag: string;
  text: string;
};
export type AboutTeamMember = {
  name: string;
  initials: string;
  role: string;
  socials: { network: "x" | "github" | "linkedin"; href: string }[];
};
export type AboutLifePhoto = { label: string; alt: string; height: number; aspectRatio: string };
export type AboutInvestor = { href: string; initials: string; name: string; company: string };

export const aboutHeroContent = {
  title: hero.title,
  description:
    "Komputy exists so finance and risk teams spend their time on judgement and impact, not on spreadsheets, reconciliations and chasing evidence.",
  /** First is the large tile; the rest stack on the right (fan out on mobile). */
  // shortcut: placeholder tiles instead of team photos, replace with real Kigali office photos before launch
  photos: [
    { label: "Kigali", alt: "Komputy office in Kigali" },
    { label: "IFRS 9", alt: "Expected Credit Loss workspace" },
    { label: "IFRS 16", alt: "Lease accounting workspace" },
  ] as AboutHeroPhoto[],
  nextPhotoLabel: "Show the next tile",
};

export const aboutValuesContent = {
  title: "Our values",
  description: ["What we believe shapes", "how we build"],
  cloudsImage: "/brand/pattern.svg",
  values: [
    {
      title: "Traceable",
      description:
        "Every figure links back to the inputs, assumptions and approvals behind it, so anyone can follow a number from the loan tape to the journal.",
    },
    {
      title: "Reproducible",
      description:
        "Inputs are hashed and engine versions pinned on every run. Run it again next year and you get the same answer.",
    },
    {
      title: "Plain English",
      description:
        "Methodology, reports and the product itself are written so a board member, an auditor and an analyst can all read them.",
    },
    {
      title: "Secure by default",
      description:
        "Workspace isolation, encryption in transit and at rest, and support access only with your admin's approval.",
    },
  ],
};

// shortcut: placeholder milestones, replace with real dated milestones before launch
export const aboutTimelineItems: AboutTimelineItem[] = [
  { href: "/services/ifrs17", year: "Next", tag: "IFRS 17", text: "IFRS 17 Insurance Contracts, with early access for Enterprise customers." },
  { href: "/services/credit-score", tag: "Credit Risk and Scoring", text: "Credit Risk and Scoring joins the platform, built on the same traceable runs." },
  { href: "/services/leases", year: "2026", tag: "IFRS 16 live", text: "Lease Accounting (IFRS 16) goes live: register, modifications, journals and maturity analysis." },
  { href: "/services/ecl", tag: "IFRS 9 live", text: "Expected Credit Loss (IFRS 9) goes live with staging, scenarios, overlays and maker and checker sign off." },
  { href: "/about", year: "2025", tag: "Founded", text: "Komputy is founded in Kigali to take the complexity out of IFRS reporting." },
];

export const aboutTimelineContent = {
  title: ["A glimpse into our history", "and where we're going next"],
  description: "The launches and milestones that shaped Komputy, and the services coming next.",
  items: aboutTimelineItems,
};

// shortcut: placeholder team members, replace with real team before launch
export const aboutTeamMembers: AboutTeamMember[] = [
  { name: "Team member", initials: "FN", role: "Founder and CEO", socials: [] },
  { name: "Team member", initials: "CR", role: "Head of Credit Risk", socials: [] },
  { name: "Team member", initials: "EN", role: "Engineering Lead", socials: [] },
  { name: "Team member", initials: "PD", role: "Product Designer", socials: [] },
  { name: "Team member", initials: "IM", role: "Implementation Lead", socials: [] },
  { name: "Team member", initials: "CS", role: "Customer Success", socials: [] },
];

export const aboutTeamContent = {
  title: ["Meet the team", "behind Komputy"],
  description:
    "A small team in Kigali combining credit risk, accounting and engineering, united by a shared goal: reporting that is right, traceable and simple.",
  cta: { label: "Get in touch", href: "/contact" },
  members: aboutTeamMembers,
};

// shortcut: placeholder culture tiles instead of photos, replace with real Kigali office photos before launch
export const aboutLifePhotos: AboutLifePhoto[] = [
  { label: "Kigali office", alt: "Our office in Kigali", height: 206, aspectRatio: "1271 / 841" },
  { label: "Methodology reviews", alt: "Reviewing methodology together", height: 232, aspectRatio: "1238 / 920" },
  { label: "Customer workshops", alt: "Workshops with finance teams", height: 382, aspectRatio: "917 / 1133" },
  { label: "Team lunch", alt: "Team lunch in Kigali", height: 301, aspectRatio: "1202 / 810" },
  { label: "Release day", alt: "Shipping a release", height: 277, aspectRatio: "1180 / 944" },
  { label: "Audit season", alt: "Supporting customers through audit season", height: 301, aspectRatio: "1253 / 828" },
  { label: "Lake Kivu offsite", alt: "Team offsite", height: 179, aspectRatio: "1083 / 610" },
];

export const aboutLifeContent = {
  title: "Life at Komputy, from Kigali",
  description:
    "We care deeply about getting the numbers right, and we also know when to step away from the screen. Some of our best ideas come from conversations with the teams who use Komputy every day.",
  photos: aboutLifePhotos,
};

export const aboutInvestors: AboutInvestor[] = [
  { href: "/about", initials: "FSC", name: "FSC (Rwanda) Limited", company: "Komputy is a product of FSC (Rwanda) Limited" },
];

export const aboutInvestorsContent = {
  title: "Backed by and powered by FSC (Rwanda) Limited",
  investors: aboutInvestors,
};
