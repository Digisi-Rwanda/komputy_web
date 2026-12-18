"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/atoms/Button";
import { Field, FormNotice, Input, Segmented, Select } from "@/components/atoms/Form";
import { callSignedIn, fieldsOf, go, msgOf, one, type SP } from "@/lib/auth/api";
import { COUNTRIES } from "@/lib/content/auth";
import { cn } from "@/lib/cn";
import { authLink } from "./AuthShell";
import { Submit } from "./bits";

type Mine = { workspace: { id: string; name: string; initial: string; country: string; entitlements: { service: string; state: string }[] }; workspaceRole: "owner" | "admin" | "member"; suspended: boolean }[];
const ROLE = { owner: "Owner", admin: "Admin", member: "Member" };
const status = (e: unknown) => (e as { status?: number }).status;

function SignedOut({ next }: { next: string }) {
  return (
    <div className="flex flex-col gap-6">
      <FormNotice tone="info">You&apos;re signed out. Log in to see your workspaces.</FormNotice>
      <ButtonLink href={`/sign-in?next=${encodeURIComponent(next)}`} arrow className="w-full">Log in</ButtonLink>
    </div>
  );
}

export function WorkspacePicker({ searchParams }: { searchParams: SP }) {
  const sp = use(searchParams);
  const next = one(sp.next);
  const router = useRouter();
  const [list, setList] = useState<{ data?: Mine; error?: string; out?: boolean }>({});
  const [attempt, setAttempt] = useState(0);
  const [sel, setSel] = useState("");
  const [state, setState] = useState<{ pending?: boolean; error?: string }>({});

  useEffect(() => {
    const ac = new AbortController();
    callSignedIn<Mine>("/api/workspaces", { signal: ac.signal }).then(
      (data) => {
        setList({ data });
        setSel(data.find((m) => !m.suspended)?.workspace.id ?? "");
        // One usable workspace and no error to show: pick it for them.
        if (data.length === 1 && !data[0].suspended && !sp.error) {
          callSignedIn<{ next: string }>("/api/workspaces/select", { body: { workspaceId: data[0].workspace.id, next: next.startsWith("/") ? next : undefined } })
            .then((r) => go(r.next, router.push), (er) => setState({ error: msgOf(er) }));
        }
      },
      (e) => !ac.signal.aborted && setList(status(e) === 401 ? { out: true } : { error: msgOf(e) }),
    );
    return () => ac.abort();
  }, [attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  if (list.out) return <SignedOut next="/select-workspace" />;
  if (list.error) return (
    <div className="flex flex-col gap-6">
      <FormNotice>{list.error}</FormNotice>
      <Button variant="outline" className="w-full" onClick={() => { setList({}); setAttempt((n) => n + 1); }}>Try again</Button>
    </div>
  );
  if (!list.data) return <FormNotice tone="info"><span aria-live="polite">Loading your workspaces…</span></FormNotice>;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState({ pending: true });
    try {
      const r = await callSignedIn<{ next: string }>("/api/workspaces/select", { body: { workspaceId: sel, next: next.startsWith("/") ? next : undefined } });
      go(r.next, router.push);
    } catch (er) { setState({ error: msgOf(er) }); }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {sp.error === "suspended" && <FormNotice>That workspace is suspended. Choose another one or contact your account manager.</FormNotice>}
      {sp.error === "not-a-member" && <FormNotice>You&apos;re no longer a member of that workspace.</FormNotice>}
      {state.error && <FormNotice>{state.error}</FormNotice>}
      {list.data.length ? (
        <fieldset className="flex flex-col border-t border-line">
          <legend className="sr-only">Workspaces</legend>
          {list.data.map((m) => (
            <label key={m.workspace.id} className={cn("flex cursor-pointer items-center gap-4 border-b border-line px-1 py-4 transition-colors hover:bg-wash has-[:checked]:bg-wash has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue", m.suspended && "cursor-not-allowed opacity-50")}>
              <span aria-hidden className="flex size-10 shrink-0 items-center justify-center bg-navy font-display text-white">{m.workspace.initial}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ink">{m.workspace.name}</span>
                <span className="mt-0.5 block font-mono text-[0.7rem] uppercase text-muted">
                  {ROLE[m.workspaceRole]} · {m.workspace.country}
                  {m.workspace.entitlements.filter((x) => x.state === "active" || x.state === "trial").map((x) => ` · ${x.service}${x.state === "trial" ? " trial" : ""}`)}
                  {m.suspended && " · suspended"}
                </span>
              </span>
              <input type="radio" name="workspace" value={m.workspace.id} checked={sel === m.workspace.id} disabled={m.suspended} onChange={() => setSel(m.workspace.id)} className="size-4 accent-blue" />
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="text-[0.95rem] text-ink-2">You&apos;re not in a workspace yet. Ask an administrator to invite you, or create one for your institution.</p>
      )}
      {list.data.length > 0 && <Submit pending={state.pending} pendingText="Opening…" disabled={!sel}>Continue</Submit>}
      <p className="flex justify-between font-mono text-[0.75rem] uppercase">
        <Link href="/new-workspace" className={authLink}>Create a workspace</Link>
        <button type="button" className="text-muted hover:text-ink" onClick={async () => { await callSignedIn("/api/auth/sign-out", { body: {} }).catch(() => null); router.push("/sign-in?signed-out=1"); }}>Sign out</button>
      </p>
    </form>
  );
}

const TRIALS = [{ value: "ecl", label: "ECL · IFRS 9" }, { value: "leases", label: "Leases · IFRS 16" }] as const;

export function NewWorkspaceForm() {
  const router = useRouter();
  const [service, setService] = useState<"ecl" | "leases">("ecl");
  const [err, setErr] = useState<{ company?: string; form?: string; out?: boolean }>({});
  const [pending, setPending] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const company = String(fd.get("company") ?? "").trim();
    if (company.length < 2) { setErr({ company: "Enter your institution's name." }); return; }
    setErr({});
    setPending(true);
    try {
      const r = await callSignedIn<{ id: string; next: string }>("/api/workspaces", { body: { company, country: String(fd.get("country") ?? ""), service } });
      go(r.next, router.push);
    } catch (er) {
      setPending(false);
      if (status(er) === 401) { setErr({ out: true }); return; }
      const f = fieldsOf(er);
      setErr(f.company ? { company: f.company } : { form: msgOf(er) });
    }
  };
  if (err.out) return <SignedOut next="/new-workspace" />;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      {err.form && <FormNotice>{err.form}</FormNotice>}
      <Field label="Institution" htmlFor="nw-company" error={err.company}><Input id="nw-company" name="company" maxLength={80} autoComplete="organization" placeholder="Your institution" aria-invalid={Boolean(err.company) || undefined} /></Field>
      <Field label="Country" htmlFor="nw-country"><Select id="nw-country" name="country" defaultValue="Rwanda">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
      <div className="flex flex-col gap-2">
        <span className="font-mono text-tag uppercase text-ink">Start a 14 day trial of</span>
        <Segmented name="service" size="sm" options={[...TRIALS]} value={service} onChange={setService} className="w-fit" />
      </div>
      <Submit pending={pending} pendingText="Creating…">Create workspace</Submit>
      <Link href="/select-workspace" className="text-center font-mono text-[0.75rem] uppercase text-muted hover:text-ink">Back to my workspaces</Link>
    </form>
  );
}
