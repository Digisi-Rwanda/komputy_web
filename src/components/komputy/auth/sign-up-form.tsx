"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { passwordOk } from "@/lib/password";
import { cn } from "@/lib/utils";
import { isEmail } from "@/lib/validation";
import type { ServiceId } from "@/types/domain";
import { authLink, Field } from "./auth-card";
import { PasswordField } from "./password-field";
import { ServicePicker } from "./service-picker";
import { ApiError } from "@/lib/api/client";
import { useSignUp } from "@/lib/auth/auth";

const COUNTRIES = ["Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi", "DR Congo", "Ethiopia", "Nigeria", "Ghana", "South Africa", "Other"];
const CURRENCIES = [["RWF", "Rwandan franc"], ["KES", "Kenyan shilling"], ["UGX", "Ugandan shilling"], ["TZS", "Tanzanian shilling"], ["USD", "US dollar"], ["EUR", "Euro"]];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const STEPS = ["You", "Company", "Services"];
const STEP_OF: Record<string, number> = { name: 0, email: 0, password: 0, company: 1, country: 1, currency: 1, fye: 1, size: 1 };

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Sign up progress">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === step ? "step" : undefined} className="flex flex-1 items-center gap-2">
          <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold", i < step ? "bg-brand-600 text-white" : i === step ? "bg-brand-100 text-brand-700 ring-1 ring-brand-500" : "bg-bg-subtle text-content-subtle")}>
            {i < step ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : i + 1}
          </span>
          <span className={cn("text-xs font-medium", i <= step ? "text-content-emphasis" : "text-content-subtle")}>{label}</span>
          {i < STEPS.length - 1 && <span aria-hidden className={cn("h-px flex-1", i < step ? "bg-brand-500" : "bg-border-subtle")} />}
        </li>
      ))}
    </ol>
  );
}

/** Three step trial sign up with per step checks. Choose one or more services to try. */
export function SignUpForm({ preselect }: { preselect?: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState<Record<string, string>>({});
  const [services, setServices] = useState<ServiceId[]>([preselect === "leases" ? "leases" : "ecl"]);
  const [size, setSize] = useState<string | null>(null);
  const [terms, setTerms] = useState(false);
  const m = useSignUp();

  const check = (n: number) => {
    const fd = new FormData(form.current!);
    const g = (k: string) => String(fd.get(k) ?? "").trim();
    const e: Record<string, string> = {};
    if (n === 0) {
      if (g("name").length < 2) e.name = "Enter your full name.";
      if (!isEmail(g("email"))) e.email = "Enter a valid email address.";
      if (!passwordOk(String(fd.get("password") ?? ""))) e.password = "Use 12+ characters that aren't in known breaches.";
    } else if (n === 1) {
      if (g("company").length < 2) e.company = "Enter your company name.";
      if (!g("country")) e.country = "Choose your country.";
    } else {
      if (!services.length) e.service = "Choose at least one service to try.";
      if (!terms) e.terms = "Please accept the Terms and Privacy Policy.";
    }
    setErr(e);
    return !Object.keys(e).length;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step < 2) { if (check(step)) setStep(step + 1); return; }
    if (!check(2)) return;
    const fd = new FormData(form.current!);
    const g = (k: string) => String(fd.get(k) ?? "").trim();
    const mm = Number(g("fye"));
    const fye = `${String(mm).padStart(2, "0")}-${new Date(2026, mm, 0).getDate()}`;
    m.mutate({ name: g("name"), email: g("email"), password: String(fd.get("password") ?? ""), company: g("company"), country: g("country"), currency: g("currency"), fye, size: g("size") || undefined, services, terms }, {
      onSuccess: (r) => router.push(r.next || `/verify-email-pending?email=${encodeURIComponent(g("email"))}`),
      onError: (er) => {
        const f = er instanceof ApiError ? er.fields : {};
        const keys = Object.keys(f).filter((k) => k in STEP_OF || k === "services" || k === "terms");
        if (!keys.length) { setErr({ terms: er.message }); return; }
        setErr(Object.fromEntries(keys.map((k) => [k === "services" ? "service" : k, f[k]])));
        setStep(Math.min(...keys.map((k) => STEP_OF[k] ?? 2)));
      },
    });
  };

  const hide = (n: number) => (step === n ? "flex" : "hidden");
  const bad = (k: string) => (err[k] ? "border-red-500" : undefined);
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-6">
      <Stepper step={step} />
      <div className={cn(hide(0), "flex-col gap-4")}>
        <h2 className="text-base font-semibold text-content-emphasis">Create your account</h2>
        <Field label="Full name" htmlFor="su-name" required error={err.name}><Input id="su-name" name="name" autoComplete="name" className={bad("name")} aria-invalid={Boolean(err.name) || undefined} /></Field>
        <Field label="Email" htmlFor="su-email" required help="A company email is preferred." error={err.email}><Input id="su-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className={bad("email")} aria-invalid={Boolean(err.email) || undefined} /></Field>
        {err.email?.includes("already") && <p className="-mt-2 text-xs"><Link href="/sign-in" className={authLink}>Sign in instead?</Link></p>}
        <Field label="Password" htmlFor="su-password" required error={err.password}><PasswordField id="su-password" meter autoComplete="new-password" invalid={Boolean(err.password)} /></Field>
        <Button type="submit" variant="brand" text="Continue" />
        <p className="text-center text-sm text-content-subtle">Already have an account? <Link href="/sign-in" className={authLink}>Sign in</Link></p>
      </div>
      <div className={cn(hide(1), "flex-col gap-4")}>
        <h2 className="text-base font-semibold text-content-emphasis">Tell us about your company</h2>
        <Field label="Company name" htmlFor="su-company" required error={err.company}><Input id="su-company" name="company" autoComplete="organization" className={bad("company")} /></Field>
        <Field label="Country" htmlFor="su-country" required error={err.country}>
          <Select id="su-country" name="country" defaultValue="" className={bad("country")}><option value="" disabled>Choose...</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</Select>
        </Field>
        <Field label="Reporting currency" htmlFor="su-currency"><Select id="su-currency" name="currency" defaultValue="RWF">{CURRENCIES.map(([c, n]) => <option key={c} value={c}>{c}, {n}</option>)}</Select></Field>
        <Field label="Financial year end" htmlFor="su-fye"><Select id="su-fye" name="fye" defaultValue="12">{MONTHS.map((m, i) => <option key={m} value={i + 1}>{new Date(2026, i + 1, 0).getDate()} {m}</option>)}</Select></Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-content-emphasis">Company size <span className="font-normal text-content-subtle">(optional)</span></span>
          <ToggleGroup options={[["1-50", "1 to 50"], ["51-250", "51 to 250"], ["250+", "250 or more"]].map(([value, label]) => ({ value, label }))} selected={size} selectAction={setSize} className="w-fit" indicatorClassName="bg-brand-50 border-brand-200" />
          <input type="hidden" name="size" value={size ?? ""} />
        </div>
        <div className="flex justify-between gap-2">
          <Button variant="outline" text="Back" onClick={() => { setErr({}); setStep(0); }} className="w-auto" />
          <Button type="submit" variant="brand" text="Continue" className="w-auto" />
        </div>
      </div>
      <div className={cn(hide(2), "flex-col gap-4")}>
        <h2 className="text-base font-semibold text-content-emphasis">Which services do you want to try?</h2>
        <ServicePicker value={services} onChange={(v) => { setServices(v); setErr((x) => ({ ...x, service: "" })); }} invalid={Boolean(err.service)} />
        {err.service ? <p role="alert" className="text-xs text-content-error">{err.service}</p> : <p className="text-xs text-content-subtle">Choose one or more. You can add others later.</p>}
        <label className="flex items-start gap-2 text-sm text-content-default">
          <Checkbox checked={terms} onCheckedChange={(v) => setTerms(v === true)} aria-invalid={Boolean(err.terms) || undefined} className="mt-0.5 data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600" />
          <span>I agree to the <Link href="/legal/terms" target="_blank" className={authLink}>Terms</Link> and <Link href="/legal/privacy" target="_blank" className={authLink}>Privacy Policy</Link></span>
        </label>
        {err.terms && <p role="alert" className="-mt-2 text-xs text-content-error">{err.terms}</p>}
        <div className="flex justify-between gap-2">
          <Button variant="outline" text="Back" onClick={() => { setErr({}); setStep(1); }} className="w-auto" />
          <Button type="submit" variant="brand" text="Create workspace" loading={m.isPending} className="w-auto" />
        </div>
      </div>
    </form>
  );
}
