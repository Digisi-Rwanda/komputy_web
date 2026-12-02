export const contactTopics = [
  { id: "demo", label: "Book a demo" },
  { id: "sales", label: "Sales" },
  { id: "support", label: "Support" },
  { id: "partnership", label: "Partnership" },
] as const;
export type ContactTopic = (typeof contactTopics)[number]["id"];
export const isContactTopic = (t: unknown): t is ContactTopic => contactTopics.some((x) => x.id === t);

export const contactCopy = {
  label: "Contact",
  title: "Talk to us",
  description: "Tell us what you need, a demo, pricing or help with your data. We'll come back within one business day.",
  success: { title: "Thanks, we've got it.", description: "We'll reply within one business day." },
  photo: { src: "/contact/talk.webp", alt: "A finance lead on a phone call in front of a finance review board" },
  chip: "Kigali, Rwanda",
  // shortcut: hours are a placeholder (no published hours yet), confirm before launch; add a phone/WhatsApp column once there is a number.
  channels: [
    { icon: "mail", title: "Write to us", lines: [{ text: "sales@komputy.com", href: "mailto:sales@komputy.com" }, { text: "support@komputy.com", href: "mailto:support@komputy.com" }] },
    { icon: "clock", title: "Working hours", lines: [{ text: "Monday to Friday, 8am to 5pm" }, { text: "East Africa Time (UTC+3)" }] },
    { icon: "pin", title: "Office", lines: [{ text: "Komputy, Kigali, Rwanda" }, { text: "security@komputy.com", href: "mailto:security@komputy.com" }] },
  ],
} as const;
