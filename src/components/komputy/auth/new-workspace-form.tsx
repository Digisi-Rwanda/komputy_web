"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { useSession } from "@/lib/auth/session";
import { AuthCard, Field } from "./auth-card";
import { ApiError } from "@/lib/api/client";
import { useCreateWorkspace } from "@/lib/workspace/workspace";

const COUNTRIES = ["Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi", "Ghana", "Nigeria", "Other"];
const TRIALS = [["ecl", "Expected Credit Loss (IFRS 9)"], ["leases", "Lease Accounting (IFRS 16)"]];

/** New workspace: company, country, one service to trial. You become its owner. */
export function NewWorkspaceForm() {
  const router = useRouter();
  const { user, signIn } = useSession();
  const m = useCreateWorkspace();
  const [service, setService] = useState("ecl");
  const [error, setError] = useState<string>();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const company = String(fd.get("company") ?? "").trim();
    if (company.length < 2) { setError("Enter your company name."); return; }
    setError(undefined);
    m.mutate({ company, country: String(fd.get("country") ?? ""), service: service as "ecl" | "leases" }, {
      onSuccess: async (r) => { toast.success(`${company} created. Your 14 day trial has started.`); await signIn(); router.push(r.next || "/hub?welcome=1"); },
      onError: (err) => { if (err instanceof ApiError && err.fields.company) setError(err.fields.company); else toast.error(err.message); },
    });
  };
  return (
    <AuthCard title="Create a workspace" sub={`You'll be the owner. Signed in as ${user.email}`}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Company name" htmlFor="nw-company" required error={error}><Input id="nw-company" name="company" maxLength={80} autoComplete="organization" autoFocus className={error ? "border-red-500" : undefined} /></Field>
        <Field label="Country" htmlFor="nw-country"><Select id="nw-country" name="country" defaultValue="Rwanda">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <div className="flex flex-col gap-2">
          <span id="nw-service" className="text-sm font-medium text-content-emphasis">Start a 14 day trial of</span>
          <RadioGroup value={service} onValueChange={setService} aria-labelledby="nw-service">
            {TRIALS.map(([v, label]) => (
              <label key={v} className="flex cursor-pointer items-center gap-3 rounded-lg border border-border-subtle px-3 py-2.5 text-sm text-content-emphasis has-[[data-state=checked]]:border-brand-500 has-[[data-state=checked]]:bg-brand-50/40">
                <RadioGroupItem value={v} />{label}
              </label>
            ))}
          </RadioGroup>
        </div>
        <Button type="submit" variant="brand" text="Create workspace" loading={m.isPending} />
      </form>
    </AuthCard>
  );
}
