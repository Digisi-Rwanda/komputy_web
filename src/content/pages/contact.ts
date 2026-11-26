export const contactTopics = [
  { id: "demo", label: "Book a demo" },
  { id: "sales", label: "Sales" },
  { id: "support", label: "Support" },
  { id: "partnership", label: "Partnership" },
] as const;
export type ContactTopic = (typeof contactTopics)[number]["id"];
export const isContactTopic = (t: unknown): t is ContactTopic => contactTopics.some((x) => x.id === t);

export const contactCopy = {
  badge: "Contact",
  title: "Talk to us",
  description: "Tell us what you need. We'll come back within one business day.",
  success: { title: "Thanks, we've got it.", description: "We'll reply within one business day." },
  cards: [
    { title: "Sales", body: "Talk to our team about your needs.", email: "sales@komputy.com" },
    { title: "Support", body: "Existing customers can also open the Help menu in the app.", email: "support@komputy.com" },
    { title: "Security", body: "Report a vulnerability.", email: "security@komputy.com" },
    { title: "Office", body: "Komputy, Kigali, Rwanda.", email: "hello@komputy.com" },
  ],
};
