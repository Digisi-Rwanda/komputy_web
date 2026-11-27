import { hero } from "@/data/content";

export type AboutTeamMember = {
  name: string;
  initials: string;
  role: string;
  socials: { network: "x" | "github" | "linkedin"; href: string }[];
};

export const aboutValuesContent = {
  title: hero.title,
  description:
    "Komputy exists so finance and risk teams spend their time on judgement and impact, not on spreadsheets, reconciliations and chasing evidence.",
  valuesTitle: "Our values",
  backedBy: "Backed by FSC (Rwanda) Limited",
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
  description: "A small team in Kigali combining credit risk, accounting and engineering.",
  cta: { label: "Get in touch", href: "/contact" },
  members: aboutTeamMembers,
};
