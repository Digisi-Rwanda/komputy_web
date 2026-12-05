"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Checkbox, Field, FormNotice, Input, Segmented, Select } from "@/components/atoms/Form";
import { call, fieldsOf, go, isEmail, msgOf, one, passwordOk, PW_RULE, type SP } from "@/lib/auth/api";
import { products } from "@/lib/content";
import { COUNTRIES, CURRENCIES, MONTHS, SIZES } from "@/lib/content/auth";
import { cn } from "@/lib/cn";
import { authLink } from "./AuthShell";
import { PasswordField, SsoBlock, Submit } from "./bits";

const LIVE = products.filter((p) => p.status === "live");
const STEPS = ["Account", "Workspace"];
const STEP_OF: Record<string, number> = { name: 0, email: 0, password: 0 };
const lastDay = (m: number) => new Date(2026, m, 0).getDate();

/** Two-step trial sign-up (Account → Workspace), per-step checks, server field errors jump back to their step. */
export function SignUpForm({ searchParams }: { searchParams: SP }) {
  const product = LIVE.find((p) => p.slug === one(use(searchParams).product));
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [chip, setChip] = useState(Boolean(product));
  const [services, setServices] = useState<string[]>(product ? [product.service] : []);
  const [size, setSize] = useState("");
  const [terms, setTerms] = useState(false);
  const [pending, setPending] = useState(false);

  const g = (k: string) => String(new FormData(form.current!).get(k) ?? "").trim();
  const check = (n: number) => {
    const e: Record<string, string> = {};
    if (n === 0) {
      if (g("name").length < 2) e.name = "Enter your full name.";
      if (!isEmail(g("email"))) e.email = "Enter a valid work email.";
      if (!passwordOk(String(new FormData(form.current!).get("password") ?? ""))) e.password = PW_RULE;
    } else {
      if (g("company").length < 2) e.company = "Enter your institution's name.";
      if (!g("country")) e.country = "Choose your country.";
      if (!services.length) e.services = "Choose at least one product to try.";
      if (!terms) e.terms = "Please accept the Terms and Privacy Policy.";
    }
    setErr(e);
    return !Object.keys(e).length;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (step === 0) { if (check(0)) setStep(1); return; }
    if (!check(1)) return;
    const mm = Number(g("fye"));
    setPending(true);
    try {
      const r = await call<{ next: string }>("/api/auth/sign-up", {
        body: { name: g("name"), email: g("email"), password: String(new FormData(form.current!).get("password") ?? ""), company: g("company"), country: g("country"), currency: g("currency"), fye: `${String(mm).padStart(2, "0")}-${lastDay(mm)}`, size: size || undefined, services, terms },
      });
      go(r.next || `/verify-email-pending?email=${encodeURIComponent(g("email"))}`, router.push);
    } catch (er) {
      setPending(false);
      const f = fieldsOf(er);
      if (!Object.keys(f).length) { setError(msgOf(er)); return; }
      setErr(f);
      setStep(Math.min(...Object.keys(f).map((k) => STEP_OF[k] ?? 1)));
    }
  };

  const toggle = (s: string) => { setServices((v) => (v.includes(s) ? v.filter((x) => x !== s) : [...v, s])); setErr((x) => ({ ...x, services: "" })); };
  const show = (n: number) => (step === n ? "flex" : "hidden");

  return (
    <>
      <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-6">
        <ol aria-label="Sign-up progress" className="flex gap-6 font-mono text-[0.72rem] uppercase">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className={cn("flex items-center gap-2 border-b-2 pb-2", i === step ? "border-blue text-ink" : i < step ? "border-ink/30 text-ink-2" : "border-transparent text-mark")}>
              <span className="tabular-nums">0{i + 1}</span>{s}
            </li>
          ))}
          <li aria-hidden className="ml-auto text-mark">Step {step + 1} / 2</li>
        </ol>
        {chip && product && (
          <p className="inline-flex w-fit items-center gap-3 border border-ink px-3 py-1.5 font-mono text-[0.72rem] uppercase">
            Starting with {product.name}
            <button type="button" aria-label={`Remove ${product.name}`} onClick={() => { setChip(false); setServices((v) => v.filter((x) => x !== product.service)); }} className="-m-1 p-1 hover:text-blue"><X className="size-3.5" strokeWidth={2} /></button>
          </p>
        )}
        {error && <FormNotice>{error}</FormNotice>}

        <div className={cn(show(0), "flex-col gap-6")}>
          <Field label="Full name" htmlFor="su-name" error={err.name}><Input id="su-name" name="name" autoComplete="name" placeholder="Your name" maxLength={80} aria-invalid={Boolean(err.name) || undefined} /></Field>
          <Field label="Work email" htmlFor="su-email" error={err.email}><Input id="su-email" name="email" type="email" autoComplete="email" placeholder="you@institution.com" maxLength={254} aria-invalid={Boolean(err.email) || undefined} /></Field>
          {err.email?.toLowerCase().includes("already") && <p className="-mt-4 text-[0.85rem]"><Link href="/sign-in" className={authLink}>Log in instead?</Link></p>}
          <PasswordField id="su-password" meter autoComplete="new-password" placeholder="12+ characters" maxLength={128} error={err.password} />
          <Submit>Continue</Submit>
        </div>

        <div className={cn(show(1), "flex-col gap-6")}>
          <Field label="Institution" htmlFor="su-company" error={err.company}><Input id="su-company" name="company" autoComplete="organization" placeholder="Your institution" maxLength={80} aria-invalid={Boolean(err.company) || undefined} /></Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Country" htmlFor="su-country" error={err.country}>
              <Select id="su-country" name="country" defaultValue="" aria-invalid={Boolean(err.country) || undefined}><option value="" disabled>Choose…</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</Select>
            </Field>
            <Field label="Reporting currency" htmlFor="su-currency"><Select id="su-currency" name="currency" defaultValue="RWF">{CURRENCIES.map(([c, n]) => <option key={c} value={c}>{c} · {n}</option>)}</Select></Field>
          </div>
          <Field label="Financial year end" htmlFor="su-fye"><Select id="su-fye" name="fye" defaultValue="12">{MONTHS.map((m, i) => <option key={m} value={i + 1}>{lastDay(i + 1)} {m}</option>)}</Select></Field>
          <div className="flex flex-col gap-2">
            <span className="font-mono text-tag uppercase text-ink">Team size <span className="text-mark">(optional)</span></span>
            <Segmented name="size" size="sm" options={SIZES} value={size} onChange={setSize} className="w-fit" />
          </div>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 font-mono text-tag uppercase text-ink">Products to try</legend>
            {LIVE.map((p) => <Checkbox key={p.slug} checked={services.includes(p.service)} onChange={() => toggle(p.service)} label={<><span className="text-ink">{p.name}</span> <span className="text-muted">· {p.text}</span></>} />)}
            {err.services && <p role="alert" className="text-[0.82rem] text-bad">{err.services}</p>}
          </fieldset>
          <div>
            <Checkbox checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={Boolean(err.terms) || undefined}
              label={<>I agree to the <Link href="/legal/terms" target="_blank" className="underline underline-offset-2">Terms</Link> and the <Link href="/legal/privacy" target="_blank" className="underline underline-offset-2">Privacy Policy</Link>.</>} />
            {err.terms && <p role="alert" className="mt-1.5 text-[0.82rem] text-bad">{err.terms}</p>}
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => { setErr({}); setStep(0); }}>Back</Button>
            <Submit pending={pending} pendingText="Creating…" className="flex-1">Create workspace</Submit>
          </div>
        </div>
      </form>
      {step === 0 && <SsoBlock />}
    </>
  );
}
