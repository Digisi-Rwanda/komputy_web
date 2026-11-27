export type EnterpriseLink = { label: string; href: string; target?: string };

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

export const enterpriseCta = {
  title: "Komputy for banks and financial groups",
  points: [
    { title: "Every entity in one workspace", body: "IFRS 9 ECL and IFRS 16 leases for the whole group, side by side." },
    { title: "SSO and custom roles", body: "Sign in with your identity provider and give each team the access it needs." },
    { title: "SLA and a named manager", body: "A contracted response time and one person who knows your setup." },
    { title: "Support access only with your consent", body: "Our team sees your results only when your admin approves, and every session is logged." },
  ],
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

