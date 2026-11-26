"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Check, Copy, Download, Monitor, Smartphone } from "lucide-react";
import { OtpInput } from "@/components/blocks/auth/otp-input";
import { Banner } from "@/components/blocks/dashboard/banner";
import {
  SettingsRow,
  SettingsSection,
} from "@/components/blocks/dashboard/settings-section";
import {
  ModalFooter,
  ModalHeader,
  ModalShell,
} from "@/components/blocks/modals/modal-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { download } from "@/lib/csv";
import { passwordOk } from "@/lib/password";
import { cn } from "@/lib/utils";
import { useAccount, useChangePassword, useMfaDisable, useMfaSetup, useMfaVerify, useMySessions, useRevokeSession } from "@/lib/workspace/account";
import { useSession } from "@/lib/auth/session";

const STEPS = ["Password", "Scan", "Verify", "Save codes"];

function Qr({ uri }: { uri: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(uri, { type: "svg", margin: 1, errorCorrectionLevel: "M" })
      .then(setSvg)
      .catch(() => setSvg(""));
  }, [uri]);
  return (
    <div
      role="img"
      aria-label="QR code for your authenticator app"
      className="border-border-subtle size-40 shrink-0 rounded-lg border bg-white p-2 [&_svg]:size-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2">
      {STEPS.map((s, i) => (
        <li
          key={s}
          className="flex flex-1 items-center gap-2"
          aria-current={i === step ? "step" : undefined}
        >
          <span
            className={cn(
              "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
              i < step
                ? "bg-brand-600 text-white"
                : i === step
                  ? "bg-brand-50 text-brand-700 ring-brand-600 ring-1"
                  : "bg-bg-muted text-content-subtle",
            )}
          >
            {i < step ? <Check className="size-3.5" /> : i + 1}
          </span>
          <span
            className={cn(
              "hidden text-xs sm:inline",
              i === step
                ? "text-content-emphasis font-medium"
                : "text-content-subtle",
            )}
          >
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** NA4 password, MFA enrolment (password, scan, verify, save codes) and sessions. */
export function AccountSecurity({ mfaRequired }: { mfaRequired?: boolean }) {
  const { user } = useSession();
  const acc = useAccount();
  const mfa = acc.data?.mfa ?? user.mfa;
  const sq = useMySessions();
  const sessions = sq.data ?? [];
  const revoke = useRevokeSession();
  const changePw = useChangePassword();
  const setup = useMfaSetup();
  const verifyMfa = useMfaVerify();
  const disable = useMfaDisable();
  const secret = setup.data?.secret ?? "";
  const backupCodes = setup.data?.backupCodes ?? [];
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ cur: "", next: "" });
  const changed = acc.data?.passwordChanged ?? "";
  const [setupOpen, setSetupOpen] = useState(false);
  const [offOpen, setOffOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [password, setPassword] = useState("");
  const [bad, setBad] = useState<string | null>(null);
  const [stored, setStored] = useState(false);
  const reset = () => {
    setStep(0);
    setPassword("");
    setBad(null);
    setStored(false);
    setup.reset();
  };
  const startSetup = () => setup.mutate(password, { onSuccess: () => setStep(1), onError: (e) => toast.error(e.message) });
  const verify = (code: string) => {
    if (code.length < 6) {
      setBad("Enter all 6 digits.");
      return;
    }
    verifyMfa.mutate(code, { onSuccess: () => { setBad(null); setStep(3); }, onError: (e) => setBad(e.message) });
  };
  const uri = setup.data?.uri ?? "";

  return (
    <div className="flex flex-col gap-6">
      {mfaRequired && !mfa && (
        <Banner
          variant="warning"
          title="Your workspace requires two factor authentication."
          description="Set it up to continue using Komputy."
        />
      )}
      <SettingsSection
        title="Password"
        description={`Last changed ${changed}`}
        footerActions={
          <Button
            variant="secondary"
            className="h-8 w-fit"
            text="Change password"
            onClick={() => setPwOpen(true)}
          />
        }
      >
        <SettingsRow
          title="Sign in"
          description="Email and password, plus your second factor when it's on."
        >
          <span className="text-content-emphasis text-sm">{user.email}</span>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title={
          <span className="flex items-center gap-2">
            Two factor authentication{" "}
            <ToneBadge tone={mfa ? "positive" : "warning"}>
              {mfa ? "On" : "Off"}
            </ToneBadge>
          </span>
        }
        description={
          mfa
            ? "Authenticator app · backup codes saved"
            : mfaRequired
              ? "Required by your workspace"
              : "Recommended for every account"
        }
        footerActions={
          mfa && !setupOpen ? (
            <Button
              variant="secondary"
              className="h-8 w-fit"
              text="Turn off"
              onClick={() => setOffOpen(true)}
            />
          ) : (
            <Button
              variant="brand"
              className="h-8 w-fit"
              text="Set up authenticator app"
              onClick={() => {
                reset();
                setSetupOpen(true);
              }}
            />
          )
        }
      >
        <SettingsRow
          title="Authenticator app"
          description="Google Authenticator, 1Password or Authy."
        >
          <span className="text-content-subtle text-sm">
            {mfa ? "Connected" : "Not set up"}
          </span>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title="Active sessions"
        description="Devices signed in to your account."
        footerActions={
          <Button
            variant="secondary"
            className="h-8 w-fit"
            text="Sign out all other sessions"
            disabled={sessions.length < 2}
            onClick={() =>
              revoke.mutate("others", { onSuccess: () => toast.success("Signed out of all other sessions"), onError: (e) => toast.error(e.message) })
            }
          />
        }
      >
        {sq.isError && <p className="text-content-subtle py-3 text-sm">{sq.error.message}</p>}
        {sessions.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center gap-3 py-3 text-sm"
          >
            {s.mobile ? (
              <Smartphone className="text-content-subtle size-4" aria-hidden />
            ) : (
              <Monitor className="text-content-subtle size-4" aria-hidden />
            )}
            <span className="text-content-emphasis flex-1">{s.name}</span>
            {s.current ? (
              <ToneBadge tone="positive">This device</ToneBadge>
            ) : (
              <>
                <span className="text-content-subtle text-xs">
                  {s.lastSeen}
                </span>
                <Button
                  variant="outline"
                  className="h-8 w-fit"
                  text="Sign out"
                  onClick={() =>
                    revoke.mutate(s.id, { onSuccess: () => toast.success(`Signed out ${s.name}`), onError: (e) => toast.error(e.message) })
                  }
                />
              </>
            )}
          </div>
        ))}
      </SettingsSection>

      <ModalShell
        open={pwOpen}
        onOpenChange={(v) => {
          setPwOpen(v);
          if (!v) setPw({ cur: "", next: "" });
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            changePw.mutate({ current: pw.cur, next: pw.next }, {
              onSuccess: () => {
                setPwOpen(false);
                setPw({ cur: "", next: "" });
                sq.refetch();
                toast.success("Password changed · other sessions signed out");
              },
              onError: (err) => toast.error(err.message),
            });
          }}
        >
          <ModalHeader title="Change password" />
          <div className="flex flex-col gap-4 px-4 py-6 sm:px-6">
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
              Current password
              <Input
                type="password"
                value={pw.cur}
                onChange={(e) => setPw((x) => ({ ...x, cur: e.target.value }))}
                autoComplete="current-password"
              />
            </label>
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
              New password
              <Input
                type="password"
                value={pw.next}
                onChange={(e) => setPw((x) => ({ ...x, next: e.target.value }))}
                autoComplete="new-password"
              />
            </label>
            <p
              className={cn(
                "text-xs",
                pw.next && !passwordOk(pw.next)
                  ? "text-content-warning"
                  : "text-content-subtle",
              )}
            >
              At least 12 characters, mixing letters, numbers or symbols. Common
              passwords are refused.
            </p>
          </div>
          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              className="h-8 w-fit px-3"
              text="Cancel"
              onClick={() => setPwOpen(false)}
            />
            <Button
              type="submit"
              className="h-8 w-fit px-3"
              text="Change password"
              disabled={!pw.cur || !passwordOk(pw.next)}
              loading={changePw.isPending}
            />
          </ModalFooter>
        </form>
      </ModalShell>

      <ModalShell
        open={offOpen}
        onOpenChange={(v) => {
          setOffOpen(v);
          if (!v) setPassword("");
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            disable.mutate(password, {
              onSuccess: () => {
                setOffOpen(false);
                setPassword("");
                toast.success("Two factor authentication is off");
              },
              onError: (err) => toast.error(err.message),
            });
          }}
        >
          <ModalHeader
            title="Turn off two factor authentication?"
            description={
              mfaRequired
                ? "Your workspace requires MFA, so you'll be asked to set it up again straight away."
                : "Your account will be protected by your password only."
            }
          />
          <div className="px-4 py-6 sm:px-6">
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
              Confirm your password
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </label>
          </div>
          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              className="h-8 w-fit px-3"
              text="Cancel"
              onClick={() => setOffOpen(false)}
            />
            <Button
              type="submit"
              variant="danger"
              className="h-8 w-fit px-3"
              text="Turn off"
              disabled={!password}
              loading={disable.isPending}
            />
          </ModalFooter>
        </form>
      </ModalShell>

      <ModalShell
        open={setupOpen}
        onOpenChange={(v) => {
          setSetupOpen(v);
          if (!v) reset();
        }}
        className="max-w-lg"
      >
        <ModalHeader title="Set up authenticator app" />
        <div className="flex flex-col gap-5 px-4 py-6 sm:px-6">
          <Stepper step={step} />
          {step === 0 && (
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
              Confirm your password
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && password) startSetup();
                }}
                autoComplete="current-password"
                autoFocus
              />
            </label>
          )}
          {step === 1 && (
            <div className="flex flex-wrap items-center gap-5">
              <Qr uri={uri} />
              <div className="text-content-default flex min-w-0 flex-col gap-2 text-sm">
                <p>Scan with Google Authenticator, 1Password or Authy.</p>
                <p className="text-content-subtle text-xs">
                  Can&apos;t scan? Enter this key:
                </p>
                <p className="text-content-emphasis flex items-center gap-1 break-all font-mono">
                  {secret.replace(/(.{4})/g, "$1 ").trim()}
                  <CopyButton value={secret} successMessage="Secret copied" />
                </p>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="flex flex-col items-center gap-3">
              <p className="text-content-default text-sm">
                Enter the 6 digit code from your app.
              </p>
              <OtpInput error={Boolean(bad)} onComplete={verify} autoFocus />
              {bad && (
                <p role="alert" className="text-content-error text-xs">
                  {bad}
                </p>
              )}
            </div>
          )}
          {step === 3 && (
            <div className="flex flex-col gap-4">
              <p className="text-content-default text-sm">
                Each code works once. Store them somewhere safe, like your
                password manager.
              </p>
              <ol className="bg-bg-muted text-content-emphasis grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg p-4 font-mono text-sm">
                {backupCodes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="h-8 w-fit"
                  icon={<Download className="size-4" />}
                  text="Download"
                  onClick={() =>
                    download(
                      "komputy-backup-codes.txt",
                      backupCodes.join("\n"),
                      "text/plain",
                    )
                  }
                />
                <Button
                  variant="secondary"
                  className="h-8 w-fit"
                  icon={<Copy className="size-4" />}
                  text="Copy"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(backupCodes.join("\n"))
                      .catch(() => {});
                    toast.success("Codes copied");
                  }}
                />
              </div>
              <label className="text-content-default flex items-center gap-2 text-sm">
                <Checkbox
                  checked={stored}
                  onCheckedChange={(v) => setStored(v === true)}
                />
                I&apos;ve stored these codes safely
              </label>
            </div>
          )}
        </div>
        <ModalFooter>
          {step === 0 && (
            <Button
              className="h-8 w-fit px-3"
              text="Continue"
              disabled={!password}
              loading={setup.isPending}
              onClick={startSetup}
            />
          )}
          {step === 1 && (
            <Button
              className="h-8 w-fit px-3"
              text="Next"
              onClick={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <Button
              variant="secondary"
              className="h-8 w-fit px-3"
              text="Back"
              onClick={() => {
                setBad(null);
                setStep(1);
              }}
            />
          )}
          {step === 3 && (
            <Button
              variant="brand"
              className="h-8 w-fit px-3"
              text="Finish"
              disabled={!stored}
              onClick={() => {
                setSetupOpen(false);
                reset();
                toast.success("Two factor authentication is on");
              }}
            />
          )}
        </ModalFooter>
      </ModalShell>
    </div>
  );
}
