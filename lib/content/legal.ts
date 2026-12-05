// TODO legal review: plain-language placeholder text. Not reviewed by counsel; no certifications are claimed.
export const legalDocs = ["terms", "privacy", "dpa", "cookies"] as const;
export type LegalDoc = (typeof legalDocs)[number];

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "subprocessors" }
  | { type: "cookies" };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };
export type LegalDocument = { label: string; title: string; updated: string; version: string; inShort: string; sections: LegalSection[] };

const contact = (topic: string): LegalSection => ({
  id: "contact",
  title: "Contact",
  blocks: [{ type: "p", text: `Questions about ${topic}? Write to legal@komputy.com or use the contact form with the Security topic. We reply within one business day.` }],
});

export const legal: Record<LegalDoc, LegalDocument> = {
  terms: {
    label: "Terms",
    title: "Terms of Service",
    updated: "2026-11-01",
    version: "2",
    inShort: "You own your data. We keep it safe, never sell it, and you can export or delete it at any time.",
    sections: [
      { id: "who-we-are", title: "Who we are", blocks: [{ type: "p", text: "Komputy is provided by FSC (Rwanda) Limited, a company registered in Rwanda, Kigali Heights, KG 7 Ave. In these terms, 'we' means FSC (Rwanda) Limited and 'you' means the institution that subscribes." }] },
      { id: "your-account", title: "Your account", blocks: [{ type: "p", text: "You are responsible for the users you invite and the roles you give them. Keep login details private and turn on multi-factor authentication for every user." }] },
      {
        id: "using-komputy",
        title: "Using Komputy",
        blocks: [
          { type: "p", text: "You can use Komputy to calculate IFRS 9 ECL and IFRS 16 lease accounting, run reports and manage your data." },
          { type: "list", items: ["Use Komputy only for your institution's own reporting.", "Do not try to access other workspaces or test our security without permission.", "Do not upload data you have no right to process."] },
        ],
      },
      {
        id: "your-data",
        title: "Your data",
        blocks: [
          { type: "p", text: "Your data is yours. We process it to provide the services you have chosen." },
          { type: "table", head: ["Data", "Who owns it", "What we do with it"], rows: [["Workspace data", "You", "Process it to provide the service"], ["Usage data", "Us", "Improve reliability and support"], ["Uploaded contracts", "You", "Extract terms only if AI is switched on"]] },
        ],
      },
      { id: "fees", title: "Fees and payment", blocks: [{ type: "p", text: "Fees are set out in your order or on the pricing page. Invoices are due within 30 days. We give at least 60 days' notice before changing prices for an existing subscription." }] },
      { id: "ai-features", title: "AI features", blocks: [{ type: "p", text: "AI features are off by default. When switched on, suggestions are shown with their source and nothing is applied until a person accepts it. We do not use your data to train shared models." }] },
      { id: "availability", title: "Availability and support", blocks: [{ type: "p", text: "We aim to keep Komputy available around the clock and announce planned maintenance in advance. Support is available Monday to Friday, 8:00 to 17:00 East Africa Time." }] },
      { id: "liability", title: "Liability", blocks: [{ type: "p", text: "Komputy supports your accounting judgements; it does not replace them. Each party's total liability is limited to the fees paid in the twelve months before the claim, except where the law does not allow a limit." }] },
      { id: "ending", title: "Ending the agreement", blocks: [{ type: "p", text: "Either party may end the agreement at the end of a subscription term. After it ends you have 30 days to export your data, after which we delete it." }] },
      contact("these terms"),
    ],
  },
  privacy: {
    label: "Privacy",
    title: "Privacy Policy",
    updated: "2026-11-01",
    version: "2",
    inShort: "We collect what we need to run Komputy and talk to you, nothing more. We never sell personal data.",
    sections: [
      { id: "scope", title: "What this covers", blocks: [{ type: "p", text: "This policy explains how FSC (Rwanda) Limited handles personal data on this website and in Komputy accounts. Data inside your workspace is covered by the Data Processing Agreement." }] },
      { id: "what-we-collect", title: "What we collect", blocks: [{ type: "list", items: ["Account details: name, work email, institution and role.", "Messages you send us through forms or email.", "Technical data: IP address, browser and pages visited, kept for security and reliability."] }] },
      { id: "why", title: "Why we use it", blocks: [{ type: "p", text: "To provide the service, keep it secure, answer your requests and, if you subscribe, send product updates. You can unsubscribe from updates at any time." }] },
      { id: "sharing", title: "Who we share it with", blocks: [{ type: "p", text: "Only with the service providers we need to run Komputy, listed in the DPA, and only under written agreements. We never sell personal data." }] },
      { id: "retention", title: "How long we keep it", blocks: [{ type: "p", text: "Account data is kept while your account is active and for up to 12 months after. Form messages are kept for up to 24 months." }] },
      { id: "rights", title: "Your rights", blocks: [{ type: "p", text: "You can ask to see, correct, export or delete your personal data, and object to how we use it. We answer within 30 days." }] },
      contact("privacy"),
    ],
  },
  dpa: {
    label: "DPA",
    title: "Data Processing Agreement",
    updated: "2026-11-01",
    version: "1",
    inShort: "You decide what happens to your workspace data. We process it only on your instructions and tell you who helps us.",
    sections: [
      { id: "roles", title: "Roles", blocks: [{ type: "p", text: "Your institution is the controller of the personal data in your workspace. FSC (Rwanda) Limited is the processor and acts only on your documented instructions." }] },
      { id: "processing", title: "Processing details", blocks: [{ type: "table", head: ["Item", "Detail"], rows: [["Subject matter", "Providing Komputy to your institution"], ["Data subjects", "Borrowers, lessors and your users"], ["Data types", "Identifiers, contract and exposure data"], ["Duration", "The subscription term plus 30 days"]] }] },
      { id: "security", title: "Security measures", blocks: [{ type: "list", items: ["Encryption in transit and at rest.", "Role-based access with multi-factor authentication.", "Logged access to production systems.", "Regular backups and tested restores."] }] },
      { id: "subprocessors", title: "Subprocessors", blocks: [{ type: "p", text: "We use the subprocessors below. We give 30 days' notice before adding one, and you may object." }, { type: "subprocessors" }] },
      { id: "breaches", title: "Personal data breaches", blocks: [{ type: "p", text: "We notify you without undue delay, and within 48 hours, after becoming aware of a breach affecting your data, with what we know and what we are doing." }] },
      { id: "end", title: "Return and deletion", blocks: [{ type: "p", text: "At the end of the agreement you can export your data for 30 days. We then delete it, including from backups within their normal cycle." }] },
      contact("this agreement"),
    ],
  },
  cookies: {
    label: "Cookies",
    title: "Cookie Policy",
    updated: "2026-11-01",
    version: "1",
    inShort: "We use a few cookies to keep you signed in and the site secure. Anything else is off until you say yes.",
    sections: [
      { id: "what", title: "What cookies are", blocks: [{ type: "p", text: "Cookies are small files a website stores in your browser. We use them sparingly and only where they do a job." }] },
      { id: "which", title: "Cookies we use", blocks: [{ type: "cookies" }] },
      { id: "choices", title: "Your choices", blocks: [{ type: "p", text: "Strictly necessary cookies cannot be switched off because the site does not work without them. Use Manage preferences to switch the others on or off at any time." }] },
      contact("cookies"),
    ],
  },
};

export type CookieCategory = "necessary" | "preferences" | "analytics";
export const cookieCategories: { id: CookieCategory; label: string; text: string; locked?: boolean }[] = [
  { id: "necessary", label: "Strictly necessary", text: "Sign-in, security and load balancing. Always on.", locked: true },
  { id: "preferences", label: "Preferences", text: "Remember choices such as your workspace and region." },
  { id: "analytics", label: "Analytics", text: "Anonymous page counts to see what helps." },
];
// TODO legal review: confirm the actual cookie inventory before launch.
export const cookieTable: { name: string; category: CookieCategory; purpose: string; duration: string }[] = [
  { name: "kp_session", category: "necessary", purpose: "Keeps you signed in", duration: "Session" },
  { name: "kp_csrf", category: "necessary", purpose: "Protects forms against forgery", duration: "Session" },
  { name: "kp_cookie_prefs", category: "necessary", purpose: "Stores your cookie choices", duration: "12 months" },
  { name: "kp_workspace", category: "preferences", purpose: "Remembers your last workspace", duration: "6 months" },
  { name: "kp_metrics", category: "analytics", purpose: "Counts page views, no profiles", duration: "13 months" },
];
