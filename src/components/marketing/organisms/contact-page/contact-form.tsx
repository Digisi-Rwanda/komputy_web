"use client";

import { api } from "@/lib/api/client";
import {
  contactCopy,
  contactTopics,
  type ContactTopic,
} from "@/content/pages/contact";
import { cn } from "@/lib/utils";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SERVICES = [
  { id: "ecl", label: "ECL (IFRS 9)" },
  { id: "leases", label: "Leases (IFRS 16)" },
  { id: "credit-score", label: "Credit scoring" },
  { id: "ifrs17", label: "IFRS 17" },
] as const;

const label = "mb-2 block text-[14px] font-medium text-navy-800";
const field =
  "block w-full rounded-xl border border-transparent bg-mint-50 px-4 text-[15px] text-navy-900 ring-1 ring-navy-900/[0.06] placeholder:text-navy-400 transition-[background-color,box-shadow] hover:bg-mint-100/70 focus:bg-pure-white focus:outline-none focus:ring-2 focus:ring-brand-500 aria-[invalid=true]:ring-red-400";
const chip = (on: boolean) =>
  cn(
    "rounded-full border px-4 py-2 text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
    on
      ? "border-navy-900 bg-navy-900 text-pure-white"
      : "border-transparent bg-mint-50 text-navy-700 ring-1 ring-navy-900/[0.06] hover:bg-mint-100",
  );

type Field =
  "name" | "email" | "company" | "country" | "services" | "message" | "consent";
type Errors = Partial<Record<Field, string>>;

/** Contact form with topic tabs; sends a lead to `POST /access-requests/public/contact` (same rules as the server). */
export function ContactForm({ defaultTopic }: { defaultTopic: ContactTopic }) {
  const [topic, setTopic] = useState<ContactTopic>(defaultTopic);
  const [services, setServices] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const next: Errors = {};
    if (v("name").length < 2) next.name = "Enter your full name.";
    if (!EMAIL.test(v("email"))) next.email = "Enter a valid work email.";
    if (v("company").length < 2) next.company = "Enter your institution.";
    if (!v("country")) next.country = "Enter your country.";
    if (!services.length) next.services = "Pick at least one service.";
    if (v("message").length < 10)
      next.message = "Tell us a little more (10 characters or more).";
    else if (v("message").length > 2000)
      next.message = "Keep the message under 2,000 characters.";
    if (d.get("consent") !== "on")
      next.consent = "Please agree to be contacted.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const res = await api.post<{ reference: string; name: string }>(
        "/access-requests/public/contact",
        {
          name: v("name"),
          email: v("email"),
          company: v("company"),
          country: v("country"),
          services,
          message: v("message"),
          consent: true,
          topic,
          website: v("website") || undefined,
        },
      );
      setReference(res.reference);
      toast.success(contactCopy.success.title);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not send your message. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (reference)
    return (
      <div
        role="status"
        className="animate-slide-up-fade flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-[28px] bg-pure-white p-10 text-center shadow-[0_24px_60px_-34px_rgba(11,45,77,0.4)] ring-1 ring-navy-900/5"
      >
        <CheckCircle2 aria-hidden className="size-10 text-brand-600" />
        <p className="text-lg font-medium text-navy-900">
          {contactCopy.success.title}
        </p>
        <p className="text-sm text-navy-500">
          {contactCopy.success.description}
        </p>
        <p className="text-xs text-navy-400">Reference {reference}</p>
        <a
          href="/sign-up"
          className="mt-3 text-sm font-medium text-navy-900 underline underline-offset-4"
        >
          Start a free trial meanwhile
        </a>
      </div>
    );

  const err = (k: Field) =>
    errors[k] && (
      <p
        id={`contact-${k}-error`}
        role="alert"
        className="mt-1.5 text-xs text-red-600"
      >
        {errors[k]}
      </p>
    );
  const aria = (k: Field) => ({
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `contact-${k}-error` : undefined,
  });

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-6 rounded-[28px] bg-pure-white p-[clamp(1.25rem,3vw,2.5rem)] shadow-[0_24px_60px_-34px_rgba(11,45,77,0.4)] ring-1 ring-navy-900/5"
    >
      <fieldset>
        <legend className={label}>Topic</legend>
        <div role="radiogroup" className="flex flex-wrap gap-2">
          {contactTopics.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={topic === t.id}
              onClick={() => setTopic(t.id)}
              className={chip(topic === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={label}>
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            className={cn(field, "h-12")}
            {...aria("name")}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>
            Work email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className={cn(field, "h-12")}
            {...aria("email")}
          />
          {err("email")}
        </div>
        <div>
          <label htmlFor="contact-company" className={label}>
            Institution
          </label>
          <input
            id="contact-company"
            name="company"
            autoComplete="organization"
            className={cn(field, "h-12")}
            {...aria("company")}
          />
          {err("company")}
        </div>
        <div>
          <label htmlFor="contact-country" className={label}>
            Country
          </label>
          <input
            id="contact-country"
            name="country"
            autoComplete="country-name"
            placeholder="Rwanda"
            className={cn(field, "h-12")}
            {...aria("country")}
          />
          {err("country")}
        </div>
      </div>
      <fieldset
        aria-describedby={
          errors.services ? "contact-services-error" : undefined
        }
      >
        <legend className={label}>Services</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICES.map((s) => {
            const on = services.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setServices((cur) =>
                    on ? cur.filter((x) => x !== s.id) : [...cur, s.id],
                  )
                }
                className={chip(on)}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        {err("services")}
      </fieldset>
      <div>
        <label htmlFor="contact-message" className={label}>
          How can we help?
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          maxLength={2000}
          className={cn(field, "resize-y py-3")}
          {...aria("message")}
        />
        {err("message")}
      </div>
      {/* Honeypot: hidden from people, bots fill it and the server drops the lead. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />
      <div>
        <label className="flex items-start gap-2.5 text-sm text-navy-600">
          <input
            type="checkbox"
            name="consent"
            className="mt-0.5 size-4 rounded border-navy-300 accent-navy-900 focus:ring-brand-500"
            {...aria("consent")}
          />
          I agree that Komputy may contact me about this request.
        </label>
        {err("consent")}
      </div>
      <button
        type="submit"
        disabled={busy}
        className="group inline-flex items-center self-start rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
      >
        <span className="flex h-12 items-center rounded-full bg-navy-900 px-7 text-[15px] font-semibold text-pure-white transition-colors group-hover:bg-navy-800">
          {busy ? "Sending..." : "Send message"}
        </span>
        <span className="-ml-1 flex size-12 items-center justify-center rounded-full bg-navy-900 text-pure-white ring-4 ring-pure-white transition-[transform,background-color] duration-300 group-hover:rotate-45 group-hover:bg-brand-600 motion-reduce:transition-none">
          <ArrowUpRight aria-hidden className="size-4" />
        </span>
      </button>
    </form>
  );
}
