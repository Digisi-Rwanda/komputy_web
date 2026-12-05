"use client";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Field, Input, Select, Textarea, Checkbox, Segmented, FormNotice } from "@/components/atoms/Form";
import { Button, ArrowLink } from "@/components/atoms/Button";
import { apiFetch, ApiError } from "@/lib/api";
import { products } from "@/lib/content";
import { contactTopics, countries, type ContactTopic } from "@/lib/content/contact";
import { cn } from "@/lib/cn";

type Errors = Partial<Record<"name" | "email" | "company" | "consent", string>>;
const isTopic = (v: string | null): v is ContactTopic => contactTopics.some((t) => t.value === v);

/** Reads ?topic= (must render inside <Suspense>). */
export function ContactFormFromQuery() {
  const q = useSearchParams().get("topic");
  return <ContactForm initialTopic={isTopic(q) ? q : "demo"} />;
}

export function ContactForm({ initialTopic = "demo" }: { initialTopic?: ContactTopic }) {
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [services, setServices] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState<{ reference: string; name: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const next: Errors = {};
    if (!v("name")) next.name = "Tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = "Enter a valid work email.";
    if (!v("company")) next.company = "Tell us your institution.";
    if (!f.get("consent")) next.consent = "Please agree so we can reply.";
    setErrors(next);
    if (Object.keys(next).length) {
      e.currentTarget.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    setBusy(true);
    setServerError("");
    try {
      const res = await apiFetch<{ reference: string; name: string }>("/api/access-requests/public/contact", {
        body: { name: v("name"), email: v("email"), company: v("company"), country: v("country"), services, message: v("message"), consent: true, topic, website: v("website") },
      });
      setDone(res);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div role="status" className="flex h-full flex-col justify-center gap-5 py-10">
        <CheckCircle2 className="size-10 text-ok" strokeWidth={1.5} aria-hidden />
        <h2 className="font-display text-h2">Thanks{done.name ? `, ${done.name.split(" ")[0]}` : ""}.</h2>
        <p className="max-w-[44ch] text-lead text-ink-2">We have your message and will reply within one business day.</p>
        <p className="font-mono text-tag uppercase">Reference <span className="bg-wash px-2 py-1 text-blue">{done.reference}</span></p>
        <ArrowLink href="/updates">Read the latest updates</ArrowLink>
      </div>
    );

  const err = (k: keyof Errors) => (errors[k] ? { "aria-invalid": true as const, "aria-describedby": `c-${k}-error` } : {});
  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-8" aria-busy={busy}>
      <fieldset>
        <legend className="mb-3 font-mono text-tag uppercase">Topic</legend>
        <Segmented name="topic" options={[...contactTopics]} value={topic} onChange={setTopic} />
      </fieldset>
      <div className="grid gap-8 sm:grid-cols-2">
        <Field label="Full name" htmlFor="c-name" required error={errors.name}>
          <Input id="c-name" name="name" autoComplete="name" placeholder="Your name" {...err("name")} />
        </Field>
        <Field label="Work email" htmlFor="c-email" required error={errors.email}>
          <Input id="c-email" name="email" type="email" autoComplete="email" placeholder="you@institution.com" {...err("email")} />
        </Field>
        <Field label="Institution" htmlFor="c-company" required error={errors.company}>
          <Input id="c-company" name="company" autoComplete="organization" placeholder="Your institution" {...err("company")} />
        </Field>
        <Field label="Country" htmlFor="c-country">
          <Select id="c-country" name="country" defaultValue="Rwanda">
            {countries.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
      </div>
      <fieldset>
        <legend className="mb-3 font-mono text-tag uppercase">Products</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {products.map((p) => (
            <Checkbox
              key={p.service}
              label={p.name}
              checked={services.includes(p.service)}
              onChange={(e) => setServices((s) => (e.target.checked ? [...s, p.service] : s.filter((x) => x !== p.service)))}
            />
          ))}
        </div>
      </fieldset>
      <Field label="How can we help?" htmlFor="c-message">
        <Textarea id="c-message" name="message" maxLength={4000} placeholder="Tell us a little about your portfolio or your leases…" />
      </Field>
      {/* honeypot: real users never fill this (server drops submissions that do) */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div>
        <Checkbox name="consent" label="I agree that Komputy may contact me about this request." {...err("consent")} />
        {errors.consent && <p id="c-consent-error" role="alert" className="mt-1.5 text-[0.82rem] text-bad">{errors.consent}</p>}
      </div>
      {serverError && <FormNotice>{serverError} You can also email <a href="mailto:sales@komputy.com" className="underline">sales@komputy.com</a>.</FormNotice>}
      <Button type="submit" variant="dark" arrow disabled={busy} className={cn("w-full")}>
        {busy ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
