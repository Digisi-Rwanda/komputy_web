"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { Camera, Check, Copy, Download, Laptop, Lock, ShieldCheck, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";
import { ApiError } from "@/lib/api/client";
import { useSession } from "@/lib/auth/session";
import { toProfileInput, type DeviceSession, type ProfileInput } from "@/lib/app/adapters/account";
import { useAccount, useBackupCodes, useChangeEmail, useChangePassword, useMfaDisable, useMfaSetup, useMfaVerify, useMySessions, useRevokeSession, useSecurityEvents, useSetAppearance, useSetPhoto, useUpdateProfile } from "@/lib/hooks/account";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, Field, Input, Select } from "@/components/app/atoms/Field";
import { Skeleton } from "@/components/app/atoms/Misc";
import { OtpInput } from "@/components/app/atoms/Otp";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Banner } from "@/components/app/molecules/Cards";
import { Segmented } from "@/components/app/molecules/Controls";
import { ConfirmModal, Modal } from "@/components/app/molecules/Overlays";
import { MacroStepper } from "@/components/app/molecules/Steppers";
import { toast } from "@/components/app/molecules/Toast";
import { ACCOUNT_TABS, LINK, MONO, Panel, SettingRow, TabNav } from "../admin/Section";

const msg = (e: unknown, fallback = "Something went wrong. Try again.") => (e instanceof ApiError ? e.message : fallback);
const ROLE: Record<string, string> = { owner: "Owner", admin: "Admin", member: "Member" };

/** Photo tile (click to upload, ≤200 KB data URL per the server's PhotoDto) + name + tabs, on every /account/* screen. */
export function AccountHead() {
  const { user, workspace, data } = useSession();
  const acc = useAccount();
  const setPhoto = useSetPhoto();
  const file = useRef<HTMLInputElement>(null);
  const photo = acc.data?.photo;
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 200_000) return toast("Use a PNG, JPEG or WebP image under 200 KB.");
    const r = new FileReader();
    r.onload = () => setPhoto.mutate(String(r.result), { onSuccess: () => toast("Photo updated"), onError: (err) => toast(msg(err)) });
    r.readAsDataURL(f);
  };
  return (
    <header className="grid gap-5">
      <div className="flex items-center gap-5">
        <button type="button" onClick={() => file.current?.click()} aria-label="Change profile photo" disabled={setPhoto.isPending}
          className="group relative grid size-16 shrink-0 place-items-center overflow-hidden border border-line-blue bg-wash text-2xl text-ink focus-visible:outline-2 focus-visible:outline-blue lg:size-20 lg:text-3xl">
          {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <span aria-hidden>{user.initials}</span>}
          <span aria-hidden className="absolute inset-0 grid place-items-center bg-ink/50 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"><Camera strokeWidth={1.5} className="size-5" /></span>
        </button>
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pick} />
        <div className="min-w-0">
          <h1 className="truncate text-[1.75rem] leading-tight text-ink">{user.name || <Skeleton className="h-8 w-48" />}</h1>
          <p className="mt-1 text-sm break-words text-body">
            {user.email}{data?.workspace && <> · {ROLE[user.workspaceRole] ?? user.workspaceRole} at {workspace.name}</>}
            {photo && <> · <button type="button" className={LINK} onClick={() => setPhoto.mutate(null, { onSuccess: () => toast("Photo removed") })}>Remove photo</button></>}
          </p>
        </div>
      </div>
      <TabNav base="/account" tabs={ACCOUNT_TABS} label="Account sections" />
    </header>
  );
}

/** Asks for the account password, then runs `onSubmit`; server errors show inline. */
function PasswordPrompt({ open, onOpenChange, title, description, cta, onSubmit }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; cta: string; onSubmit: (pw: string) => Promise<unknown> }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await onSubmit(pw); setPw(""); setErr(""); }
    catch (x) { setErr(msg(x, "That password didn't work.")); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setPw(""); setErr(""); } }} title={title} description={description}>
      <form onSubmit={submit} className="mt-4 grid gap-4">
        <Field id="pp-pw" label="Password" error={err}><Input id="pp-pw" type="password" autoFocus autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!err || undefined} /></Field>
        <div className="flex justify-end gap-2"><Button onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" variant="primary" loading={busy} disabled={!pw}>{cta}</Button></div>
      </form>
    </Modal>
  );
}

/* ---------- Security (P42) ---------- */

function Qr({ uri }: { uri: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => { QRCode.toDataURL(uri, { margin: 1, width: 320 }).then(setSrc).catch(() => setSrc("")); }, [uri]);
  return src ? <img src={src} alt="QR code for your authenticator app. Use the setup key if you can't scan it." className="size-40" /> : <Skeleton className="size-40" />;
}

type Setup = { uri: string; secret: string; backupCodes: string[] };
function SetupModal({ open, onOpenChange, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; onDone: (codes: string[]) => void }) {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [step, setStep] = useState<"scan" | "verify">("scan");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const start = useMfaSetup();
  const check = useMfaVerify();
  const reset = () => { setSetup(null); setStep("scan"); setCode(""); setErr(""); };
  if (open && !setup) return <PasswordPrompt open onOpenChange={(o) => !o && onOpenChange(false)} title="Turn on two-step verification" description="Confirm your password to create a new authenticator key." cta="Continue" onSubmit={async (pw) => setSetup(await start.mutateAsync(pw))} />;
  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) return setErr("Enter all 6 digits.");
    check.mutate(code, {
      onSuccess: () => { const codes = setup?.backupCodes ?? []; reset(); onDone(codes); },
      onError: (x) => { setErr(msg(x, "That code didn't match. Codes change every 30 seconds, try the newest one.")); setCode(""); },
    });
  };
  const secret = setup?.secret.replace(/(.{4})/g, "$1 ").trim() ?? "";
  return (
    <Modal open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }} width={480} title="Turn on two-step verification" description="Use an authenticator app such as Google Authenticator, Microsoft Authenticator or 1Password.">
      <MacroStepper className="mt-4" current={step === "scan" ? 0 : 1} steps={["Scan", "Verify"]} />
      {step === "scan" ? (
        <div className="mt-5 grid gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <div className="border border-line p-2">{setup && <Qr uri={setup.uri} />}</div>
            <div className="grid min-w-0 flex-1 gap-2 text-sm text-body">
              <p>1. Open your app and add an account.</p>
              <p>2. Scan this code, or type the setup key:</p>
              <p className="flex items-center gap-2">
                <code className="min-w-0 border border-line bg-fill px-2 py-1 font-mono text-[0.82rem] break-all text-ink select-all">{secret}</code>
                <button type="button" aria-label="Copy setup key" onClick={() => (navigator.clipboard?.writeText(setup?.secret ?? ""), toast("Setup key copied"))} className="grid size-8 shrink-0 place-items-center border border-line-2 hover:border-ink focus-visible:outline-2 focus-visible:outline-blue"><Copy strokeWidth={1.5} className="size-4" /></button>
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2"><Button onClick={() => onOpenChange(false)}>Cancel</Button><Button variant="primary" onClick={() => setStep("verify")} autoFocus>Next: enter code</Button></div>
        </div>
      ) : (
        <form className="mt-5 grid gap-4" onSubmit={verify} noValidate>
          <div className="grid gap-2">
            <p id="otp-help" className="text-sm text-body">Enter the 6-digit code your app shows for Komputy.</p>
            <OtpInput value={code} onChange={(v) => (setCode(v), setErr(""))} invalid={!!err} autoFocus />
            <p role="alert" className="text-xs text-bad empty:hidden">{err}</p>
          </div>
          <div className="flex justify-between gap-2"><Button variant="ghost" onClick={() => setStep("scan")}>Back</Button><Button type="submit" variant="primary" loading={check.isPending} disabled={code.replace(/\D/g, "").length < 6}>Verify and turn on</Button></div>
        </form>
      )}
    </Modal>
  );
}

function BackupCodes({ codes }: { codes: string[] }) {
  const [saved, setSaved] = useState(false);
  const text = codes.join("\n");
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`Komputy backup codes\n\n${text}\n`], { type: "text/plain" }));
    a.download = "komputy-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section aria-labelledby="bk-h" className="relative border border-dashed border-line-blue bg-wash/50 p-4">
      <h3 id="bk-h" className={cn(MONO, "flex items-center gap-2 font-medium text-ink")}><span aria-hidden className="size-2 bg-blue" />Backup codes · shown once</h3>
      <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {codes.map((c) => <li key={c} className="border border-line-2 bg-white py-2 text-center font-mono text-[0.85rem] tracking-[0.04em] text-ink">{c}</li>)}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => (navigator.clipboard?.writeText(text), toast(`${codes.length} codes copied`))}><Copy strokeWidth={1.5} className="size-3.5" />Copy all</Button>
        <Button size="sm" onClick={download}><Download strokeWidth={1.5} className="size-3.5" />Download .txt</Button>
        <Checkbox className="sm:ml-auto" checked={saved} onChange={(e) => setSaved(e.target.checked)} label="I've saved these codes somewhere safe" />
      </div>
    </section>
  );
}

const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];
const score = (pw: string) => (pw.length < 12 ? 0 : 1 + [/[a-z]/, /[A-Z]/, /\d/, /[^\w]/].filter((r) => r.test(pw)).length - (pw.length < 14 ? 1 : 0)) as 0 | 1 | 2 | 3 | 4;

function PasswordPanel({ changed, email }: { changed: string; email: string }) {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const change = useChangePassword();
  const fields = change.error?.fields ?? {};
  const s = Math.max(0, Math.min(4, score(pw)));
  const errNew = pw && pw.length < 12 ? "Use 12 or more characters" : pw && email && pw.toLowerCase().includes(email.split("@")[0].toLowerCase()) ? "Don't use your email" : fields.next ?? "";
  const errMatch = pw2 && pw2 !== pw ? "Passwords don't match" : "";
  const ok = cur && pw && !errNew && pw2 === pw && s >= 2;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    change.mutate({ current: cur, next: pw }, {
      onSuccess: () => { setCur(""); setPw(""); setPw2(""); toast("Password updated. Other sessions were signed out."); },
      onError: (x) => !Object.keys(x.fields ?? {}).length && toast(msg(x)),
    });
  };
  return (
    <Panel id="pw" title="Password" action={<span className="text-sm text-body">Last changed {changed}</span>}>
      <form noValidate className="grid gap-3 p-4" onSubmit={submit}>
        <Field id="pw-cur" label="Current password" error={fields.current} className="max-w-sm"><Input id="pw-cur" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} aria-invalid={!!fields.current || undefined} /></Field>
        <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,24rem)_1fr]">
          <Field id="pw-new" label="New password" error={errNew}><Input id="pw-new" type="password" autoComplete="new-password" aria-invalid={!!errNew || undefined} aria-describedby="pw-rules" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
          {pw && (
            <span className="flex items-center gap-3 pb-2.5" aria-live="polite">
              <span aria-hidden className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1.5 w-8", i <= s ? (s >= 3 ? "bg-s1" : s === 2 ? "bg-s2" : "bg-s3") : "bg-line")} />)}</span>
              <span className={cn(MONO, s >= 3 ? "text-s1-ink" : s === 2 ? "text-s2-ink" : "text-bad")}>{STRENGTH[s]}</span>
            </span>
          )}
        </div>
        <Field id="pw-new2" label="Confirm new password" error={errMatch} className="max-w-sm"><Input id="pw-new2" type="password" autoComplete="new-password" aria-invalid={!!errMatch || undefined} value={pw2} onChange={(e) => setPw2(e.target.value)} /></Field>
        <p id="pw-rules" className={cn(MONO, "text-body")}>12+ characters · not used before · not your email</p>
        <Button type="submit" variant="primary" className="justify-self-start" loading={change.isPending} disabledReason={!ok ? "Fill all three fields with a fair or stronger password" : undefined}>Update password</Button>
      </form>
    </Panel>
  );
}

function SessionsPanel({ timeoutHours }: { timeoutHours?: number }) {
  const q = useMySessions();
  const revoke = useRevokeSession();
  const sessions: DeviceSession[] = q.data ?? [];
  const others = sessions.filter((s) => !s.current);
  return (
    <Panel id="sess" title={`Active sessions${q.data ? ` · ${sessions.length}` : ""}`}>
      <div className="max-h-[28rem] overflow-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className={cn(MONO, "sticky top-0 border-b border-line bg-fill text-body")}><tr>{["Device", "Last active", "Action"].map((h) => <th key={h} scope="col" className="h-9 px-4 font-normal">{h}</th>)}</tr></thead>
          <tbody>
            {q.isPending && [0, 1, 2].map((i) => <tr key={i} className="border-b border-line"><td colSpan={3} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td></tr>)}
            {q.isError && <tr><td colSpan={3} className="px-4 py-3 text-sm text-bad">Couldn&apos;t load sessions. <button type="button" className={LINK} onClick={() => q.refetch()}>Retry</button></td></tr>}
            {sessions.map((s) => {
              const I = s.kind === "phone" ? Smartphone : Laptop;
              return (
                <tr key={s.id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-2.5"><span className="flex items-center gap-2.5 text-ink"><I aria-hidden strokeWidth={1.5} className="size-4 shrink-0" /><span className="min-w-0"><span className="block truncate">{s.device}</span>{s.where && <span className="block truncate font-mono text-[0.72rem] text-body">{s.where}</span>}</span></span></td>
                  <td className="px-4 font-mono text-[0.78rem]">{s.last}</td>
                  <td className="px-4">{s.current ? <StatusChip status="complete">This device</StatusChip> : (
                    <button type="button" disabled={revoke.isPending && revoke.variables === s.id} onClick={() => revoke.mutate(s.id, { onSuccess: () => toast(`${s.device} signed out`), onError: (x) => toast(msg(x)) })} className={LINK}>Revoke</button>
                  )}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
        <ConfirmModal title="Sign out other sessions?" description={`${others.length} other device${others.length === 1 ? "" : "s"} will need to sign in again.`} confirmLabel="Sign out"
          onConfirm={() => revoke.mutate("others", { onSuccess: () => toast("Other sessions signed out"), onError: (x) => toast(msg(x)) })}
          trigger={<Button size="sm" loading={revoke.isPending && revoke.variables === "others"} disabledReason={!others.length ? "No other sessions" : undefined}>Sign out other sessions</Button>} />
        {timeoutHours != null && <span className={cn(MONO, "text-body")}>Sessions end {timeoutHours} hour{timeoutHours === 1 ? "" : "s"} after you sign in · set by your workspace</span>}
      </div>
    </Panel>
  );
}

function SecurityEventsPanel() {
  const q = useSecurityEvents();
  const rows = q.data ?? [];
  return (
    <Panel id="events" title="Recent security events">
      <ul className="max-h-[28rem] divide-y divide-line overflow-auto text-sm">
        {q.isPending && [0, 1, 2].map((i) => <li key={i} className="px-4 py-3"><Skeleton className="h-4 w-full" /></li>)}
        {q.isError && <li className="px-4 py-3 text-bad">Couldn&apos;t load events. <button type="button" className={LINK} onClick={() => q.refetch()}>Retry</button></li>}
        {q.isSuccess && !rows.length && <li className="px-4 py-3 text-body">No security events yet.</li>}
        {rows.map((e) => (
          <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-2.5">
            <span className="min-w-0 text-ink">{e.label}{e.ip && <span className="ml-2 font-mono text-[0.72rem] text-body">{e.ip}</span>}</span>
            <time dateTime={e.at} className="font-mono text-[0.78rem] text-body">{new Date(e.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</time>
          </li>
        ))}
      </ul>
      {q.hasNextPage && <div className="border-t border-line px-4 py-3"><Button size="sm" loading={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()}>Load more</Button></div>}
    </Panel>
  );
}

/** Light / dark / system picker. Only light ships now. */
export function AppearancePanel() {
  const opt = [["Light", false], ["Dark", true], ["System", true]] as const;
  return (
    <Panel id="appear" title="Appearance">
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-3 p-4">
        {opt.map(([label, soon], i) => (
          <button key={label} type="button" role="radio" aria-checked={i === 0} aria-disabled={soon || undefined} onClick={() => soon && toast(`${label} theme is coming soon`)} className={cn("grid gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue", soon && "cursor-not-allowed")}>
            <span aria-hidden className={cn("grid h-16 grid-cols-[1fr_3fr] gap-1 border p-1.5", i === 0 ? "border-blue bg-white" : i === 1 ? "border-line bg-tile" : "border-line bg-[linear-gradient(90deg,white_50%,var(--color-tile)_50%)]")}>
              <span className={i === 1 ? "bg-white/15" : "bg-off-wash"} /><span className={i === 1 ? "bg-white/10" : "bg-fill"} />
            </span>
            <span className={cn(MONO, "flex items-center justify-center gap-1.5 border py-1.5", i === 0 ? "border-blue text-blue" : "border-line text-subtle")}>{label}{soon && <span className="text-[0.58rem]">· Soon</span>}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}

export function AccountSecurity() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, workspace, data } = useSession();
  const acc = useAccount();
  const disable = useMfaDisable();
  const regen = useBackupCodes();
  const [codes, setCodes] = useState<string[]>([]);
  const [prompt, setPrompt] = useState<"disable" | "codes" | null>(null);
  const requireMfa = !!data?.policy?.requireMfa;
  const on = !!acc.data?.mfa;
  const just = params.get("mfa") === "on";
  const go = (m: string | null) => router.replace(m ? `/account/security?mfa=${m}` : "/account/security", { scroll: false });

  return (
    <div className="grid gap-6">
      <AccountHead />
      {on && just ? (
        <Banner tone="success" closable><b>Two-step verification is on.</b> You can now sign off runs and post journals.</Banner>
      ) : !on && acc.data && requireMfa && data?.workspace && (
        <Banner tone="warning" action={<Button size="sm" variant="primary" onClick={() => go("setup")}>Set up</Button>}>
          <b>{workspace.name} requires two-step verification.</b> Until you turn it on you can&apos;t sign off runs or post journals.
        </Banner>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 content-start gap-6">
          <Panel id="mfa" title="Two-step verification">
            <div className="grid gap-4 p-4">
              {acc.isPending ? <Skeleton className="h-16 w-full" /> : (
                <div className="flex flex-wrap items-start gap-4">
                  <span aria-hidden className={cn("grid size-16 place-items-center border", on ? "border-line-blue bg-wash text-blue" : "border-line bg-fill text-subtle")}><ShieldCheck strokeWidth={1.25} className="size-9" /></span>
                  <div className="grid min-w-0 flex-1 gap-1">
                    <p className="flex items-center gap-2 text-ink">Authenticator app {on ? <StatusChip status="complete"><Check aria-hidden strokeWidth={2.5} className="size-3" />On</StatusChip> : <StatusChip status="needs_review">Off</StatusChip>}</p>
                    <p className="text-sm text-body">A 6-digit code from your phone each time you sign in or sign off.</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {on ? (
                        <>
                          <Button size="sm" onClick={() => setPrompt("codes")}>New backup codes</Button>
                          <Button size="sm" onClick={() => go("setup")}>Change device</Button>
                          <Button size="sm" variant="danger" onClick={() => setPrompt("disable")} disabledReason={requireMfa ? "Your workspace requires two-step verification" : undefined}><Lock strokeWidth={1.5} className="size-3.5" />Disable</Button>
                        </>
                      ) : <Button variant="primary" onClick={() => go("setup")}>Turn on</Button>}
                    </div>
                  </div>
                </div>
              )}
              {codes.length > 0 && <BackupCodes codes={codes} />}
            </div>
          </Panel>
          <PasswordPanel changed={acc.data?.passwordChanged ?? "…"} email={user.email} />
          <SessionsPanel />
          <SecurityEventsPanel />
        </div>
        <aside className="grid content-start gap-6">
          <AppearancePanel />
          <Panel id="signin-email" title="Sign-in email">
            <div className="grid gap-1 p-4">
              <p className="flex flex-wrap items-center justify-between gap-2 text-lg break-all text-ink">{user.email}<Link href="/account/profile#email" className={LINK}>Change email</Link></p>
              <p className="text-sm text-body">We&apos;ll confirm the new address before switching.</p>
            </div>
          </Panel>
        </aside>
      </div>
      <SetupModal open={params.get("mfa") === "setup"} onOpenChange={(o) => !o && go(null)} onDone={(c) => (setCodes(c), go("on"), toast("Two-step verification is on"))} />
      <PasswordPrompt open={prompt === "disable"} onOpenChange={(o) => !o && setPrompt(null)} title="Turn off two-step verification?" description="You won't be able to sign off runs or post journals until you turn it back on." cta="Turn off"
        onSubmit={async (pw) => { await disable.mutateAsync(pw); setCodes([]); setPrompt(null); go(null); toast("Two-step verification is off"); }} />
      <PasswordPrompt open={prompt === "codes"} onOpenChange={(o) => !o && setPrompt(null)} title="Create new backup codes?" description="Your old backup codes stop working." cta="Create codes"
        onSubmit={async (pw) => { setCodes((await regen.mutateAsync(pw)).backupCodes); setPrompt(null); }} />
    </div>
  );
}

/* ---------- Profile ---------- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function AccountProfile() {
  const acc = useAccount();
  return (
    <div className="grid gap-6">
      <AccountHead />
      {acc.data ? <ProfileForm key={JSON.stringify(toProfileInput(acc.data))} initial={toProfileInput(acc.data)} email={acc.data.email} verified={acc.data.emailVerified} />
        : acc.isError ? <Banner tone="danger">Couldn&apos;t load your profile. {msg(acc.error)}</Banner> : <Skeleton className="h-96 w-full" />}
    </div>
  );
}

function ProfileForm({ initial, email, verified }: { initial: ProfileInput; email: string; verified: boolean }) {
  const { user } = useSession();
  const save = useUpdateProfile();
  const changeEmail = useChangeEmail();
  const [v, setV] = useState(initial);
  const [mail, setMail] = useState(email);
  const dirty = JSON.stringify(v) !== JSON.stringify(initial) || mail !== email;
  const f = { ...save.error?.fields, ...changeEmail.error?.fields };
  const errs = {
    name: v.name.trim().length < 2 ? "Enter your full name" : f.name ?? "",
    email: !EMAIL.test(mail) ? "Enter a valid email" : f.email ?? "",
    phone: v.phone && !/^\+?[0-9 ()-]{7,20}$/.test(v.phone) ? "Use digits, spaces and an optional +" : f.phone ?? "",
  };
  const bad = Object.values(errs).some(Boolean);
  const set = (k: keyof ProfileInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bad) return;
    try {
      if (JSON.stringify(v) !== JSON.stringify(initial)) await save.mutateAsync(v);
      if (mail !== email) { await changeEmail.mutateAsync(mail); toast(`Confirmation sent to ${mail}`); } else toast("Profile saved");
    } catch (x) { if (!(x instanceof ApiError && Object.keys(x.fields).length)) toast(msg(x)); }
  };
  return (
    <form noValidate onSubmit={submit}>
      <Panel id="prof" title="Profile">
        <SettingRow label="Full name" htmlFor="p-name"><Field error={errs.name} className="max-w-md"><Input id="p-name" autoComplete="name" value={v.name} onChange={set("name")} aria-invalid={!!errs.name || undefined} /></Field></SettingRow>
        <SettingRow label="Sign-in email" htmlFor="email"><Field error={errs.email} hint={mail !== email && !errs.email ? "We'll email a link to confirm before switching." : !verified ? "Not verified yet: check your inbox." : undefined} className="max-w-md"><Input id="email" type="email" autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} aria-invalid={!!errs.email || undefined} /></Field></SettingRow>
        <SettingRow label="Job title" htmlFor="p-title"><Input id="p-title" value={v.title} onChange={set("title")} maxLength={80} className="max-w-md" /></SettingRow>
        <SettingRow label="Phone" htmlFor="p-phone"><Field error={errs.phone} className="max-w-xs"><Input id="p-phone" type="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} aria-invalid={!!errs.phone || undefined} /></Field></SettingRow>
        <SettingRow label="Language" htmlFor="p-lang"><Select id="p-lang" value={v.locale} onChange={set("locale")} className="max-w-xs"><option value="en">English</option><option value="fr">Français</option></Select></SettingRow>
        <SettingRow label="Time zone" htmlFor="p-tz"><Input id="p-tz" value={v.timeZone} onChange={set("timeZone")} maxLength={64} className="max-w-xs" /></SettingRow>
        <SettingRow label="Workspace role"><p className="text-sm text-body">{ROLE[user.workspaceRole] ?? user.workspaceRole} · changed by an owner in <Link href="/admin/members" className="text-blue hover:underline">Admin → Members</Link></p></SettingRow>
        <div className="flex justify-end gap-2 border-t border-line px-4 py-3">
          <Button disabled={!dirty} onClick={() => (setV(initial), setMail(email))}>Discard</Button>
          <Button type="submit" variant="primary" loading={save.isPending || changeEmail.isPending} disabledReason={!dirty ? "No changes yet" : bad ? "Fix the highlighted fields" : undefined}>Save changes</Button>
        </div>
      </Panel>
    </form>
  );
}

/* ---------- Appearance ---------- */

export function AccountAppearance() {
  const acc = useAccount();
  const set = useSetAppearance();
  const a = (acc.data?.appearance ?? {}) as { density?: string; negatives?: string; motion?: string };
  const save = (b: Record<string, string>) => set.mutate(b, { onSuccess: () => toast("Saved"), onError: (x) => toast(msg(x)) });
  return (
    <div className="grid gap-6">
      <AccountHead />
      <div className="grid gap-6 lg:grid-cols-2">
        <AppearancePanel />
        <Panel id="display" title="Display">
          <SettingRow label="Table density"><Segmented size="sm" label="Table density" value={a.density === "compact" ? "compact" : "comfortable"} onChange={(d) => save({ density: d })} items={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} /></SettingRow>
          <SettingRow label="Negative amounts"><Segmented size="sm" label="Negative amounts" value={a.negatives === "minus" ? "minus" : "parens"} onChange={(d) => save({ negatives: d })} items={[{ value: "parens", label: "(1,250.00)" }, { value: "minus", label: "-1,250.00" }]} /></SettingRow>
          <SettingRow label="Motion"><Segmented size="sm" label="Motion" value={a.motion === "reduce" ? "reduce" : "system"} onChange={(d) => save({ motion: d === "reduce" ? "reduce" : "" })} items={[{ value: "system", label: "Follow system" }, { value: "reduce", label: "Reduce" }]} /></SettingRow>
        </Panel>
      </div>
    </div>
  );
}
