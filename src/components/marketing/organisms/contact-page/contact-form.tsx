"use client";

import { contactCopy, contactTopics, type ContactTopic } from "@/content/pages/contact";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const label = "mb-2 block text-sm font-medium text-neutral-700";
const field = "block w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-0";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

/** Contact form with topic tabs. No backend yet: validates and shows the success state. */
export function ContactForm({ defaultTopic }: { defaultTopic: ContactTopic }) {
  const [topic, setTopic] = useState<ContactTopic>(defaultTopic);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const next: Errors = {};
    if (!v("name")) next.name = "Enter your name.";
    if (!EMAIL.test(v("email"))) next.email = "Enter a valid work email.";
    if (v("message").length < 10) next.message = "Tell us a little more (10 characters or more).";
    setErrors(next);
    if (Object.keys(next).length) return;
    setDone(true);
    toast.success(contactCopy.success.title);
  }

  if (done)
    return (
      <div role="status" className="animate-slide-up-fade flex flex-col items-center gap-3 rounded-xl border border-neutral-200 bg-white p-10 text-center">
        <CheckCircle2 aria-hidden className="size-10 text-green-600" />
        <p className="text-lg font-medium text-neutral-900">{contactCopy.success.title}</p>
        <p className="text-sm text-neutral-500">{contactCopy.success.description}</p>
        <a href="/sign-up" className="mt-3 text-sm font-medium text-neutral-900 underline underline-offset-4">Start a free trial meanwhile</a>
      </div>
    );

  const err = (k: keyof Errors) =>
    errors[k] && <p id={`contact-${k}-error`} role="alert" className="mt-1.5 text-xs text-red-600">{errors[k]}</p>;
  const aria = (k: keyof Errors) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `contact-${k}-error` : undefined });

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5 rounded-xl border border-neutral-200 bg-white p-6 sm:p-8">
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
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium transition-all",
                topic === t.id ? "border-black bg-black text-white" : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input type="hidden" name="topic" value={topic} />
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={label}>Name</label>
          <input id="contact-name" name="name" autoComplete="name" className={cn(field, "h-10")} {...aria("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>Work email</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className={cn(field, "h-10")} {...aria("email")} />
          {err("email")}
        </div>
      </div>
      <div>
        <label htmlFor="contact-company" className={label}>Institution <span className="font-normal text-neutral-400">(optional)</span></label>
        <input id="contact-company" name="company" autoComplete="organization" className={cn(field, "h-10")} />
      </div>
      <div>
        <label htmlFor="contact-message" className={label}>How can we help?</label>
        <textarea id="contact-message" name="message" rows={5} className={cn(field, "py-2")} {...aria("message")} />
        {err("message")}
      </div>
      <button type="submit" className="h-10 self-start rounded-lg border border-black bg-black px-5 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:ring-4 hover:ring-neutral-200">
        Send message
      </button>
    </form>
  );
}
