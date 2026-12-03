"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { CircleCheck } from "lucide-react";
import { SettingsRow, SettingsSection } from "@/components/blocks/dashboard/settings-section";
import { ModalFooter, ModalHeader, ModalShell } from "@/components/blocks/modals/modal-shell";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SaveBar } from "@/components/komputy/workspace/shared/save-bar";
import { toSquareWebp } from "@/lib/image";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { useAccount, useChangeEmail, useSetPhoto, useUpdateProfile } from "@/lib/workspace/account";
import type { Account } from "@/lib/workspace/types";
import { useSession } from "@/lib/auth/session";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** NA3 profile: photo, identity, locale; email change goes through verification. */
export function AccountProfile() {
  const a = useAccount();
  if (a.isPending) return <Skeleton className="h-96 w-full" />;
  if (a.isError) return <p className="text-content-subtle py-6 text-sm">{a.error.message}</p>;
  return <ProfileForm account={a.data} />;
}

function ProfileForm({ account }: { account: Account }) {
  const { user } = useSession();
  const INIT = { name: account.name, title: account.title, phone: account.phone, lang: account.locale, tz: account.timeZone, num: account.numberFormat };
  const [saved, setSaved] = useState(INIT);
  const [v, setV] = useState(INIT);
  const photo = account.photo;
  const setPhoto = useSetPhoto();
  const save = useUpdateProfile();
  const changeEmail = useChangeEmail();
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [emailOpen, setEmailOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const changes = (Object.keys(v) as (keyof typeof v)[]).filter((k) => v[k] !== saved[k]).length;
  const f = (k: keyof typeof v) => ({ id: `acc-${k}`, value: v[k], onChange: (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value })) });
  const nameErr = v.name.trim().length < 2 ? "Enter your full name" : fieldErr.name;
  const phoneErr = v.phone && !/^\+?[0-9 ()-]{7,20}$/.test(v.phone) ? "Use digits, spaces and an optional +" : fieldErr.phone;

  return (
    <div className="flex flex-col gap-6">
      <SettingsSection title="Your profile" description="How you appear to your team and on signed off reports.">
        <SettingsRow title="Photo" description="PNG, JPEG or WebP, under 10 MB.">
          <div className="flex items-center gap-2">
            <Avatar identifier={user.name} imageUrl={photo} className="size-10" />
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Upload photo" onChange={async (e) => {
              const x = e.target.files?.[0]; e.target.value = "";
              if (!x) return;
              if (x.size > 10_000_000) { toast.error("Photo must be under 10 MB"); return; }
              try { await setPhoto.mutateAsync(await toSquareWebp(x)); toast.success("Photo updated"); } catch (err) { toast.error(err instanceof Error ? err.message : "Couldn't read that image."); }
            }} />
            <Button variant="secondary" className="h-8 w-fit" text="Upload photo" onClick={() => file.current?.click()} />
            <Button variant="outline" className="h-8 w-fit" text="Remove" disabled={!photo} onClick={() => setPhoto.mutate(null, { onSuccess: () => toast.success("Photo removed"), onError: (e) => toast.error(e.message) })} />
          </div>
        </SettingsRow>
        <SettingsRow title="Full name" htmlFor="acc-name"><div className="w-full"><Input {...f("name")} maxLength={80} autoComplete="name" error={nameErr} /></div></SettingsRow>
        <SettingsRow title="Job title" htmlFor="acc-title"><div className="w-full"><Input {...f("title")} maxLength={80} autoComplete="organization-title" /></div></SettingsRow>
        <SettingsRow title="Email" description={pending ? <span className="text-content-warning">Waiting for verification of {pending}</span> : "Used to sign in and for notifications."}>
          <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
            <span className="text-content-emphasis">{user.email}</span>
            {account.emailVerified && <span className="inline-flex items-center gap-1 text-xs text-content-success"><CircleCheck className="size-3.5" />Verified</span>}
            <Button variant="secondary" className="h-8 w-fit" text="Change email" onClick={() => setEmailOpen(true)} />
          </div>
        </SettingsRow>
        <SettingsRow title="Phone" description="Optional" htmlFor="acc-phone"><div className="w-full"><Input {...f("phone")} type="tel" autoComplete="tel" placeholder="+250 7..." error={phoneErr} /></div></SettingsRow>
      </SettingsSection>
      <SettingsSection title="Language and region" description="Dates, numbers and the language of the app and your emails.">
        <SettingsRow title="Language" htmlFor="acc-lang"><div className="w-full"><Select {...f("lang")}><option value="en">English</option><option value="fr">Français</option></Select></div></SettingsRow>
        <SettingsRow title="Time zone" htmlFor="acc-tz"><div className="w-full"><Select {...f("tz")}><option value="Africa/Kigali">Africa/Kigali (UTC+2)</option><option value="Africa/Nairobi">Africa/Nairobi (UTC+3)</option><option value="Africa/Lagos">Africa/Lagos (UTC+1)</option><option value="UTC">UTC</option></Select></div></SettingsRow>
        <SettingsRow title="Number format" htmlFor="acc-num"><div className="w-full"><Select {...f("num")}><option value="1,234.56">1,234,567.89</option><option value="1 234,56">1 234 567,89</option><option value="1.234,56">1.234.567,89</option></Select></div></SettingsRow>
      </SettingsSection>
      <SaveBar changes={changes} onDiscard={() => setV(saved)} onSave={() => { if (nameErr || phoneErr) { toast.error(nameErr ?? phoneErr!); return; } save.mutate({ name: v.name, title: v.title, phone: v.phone, locale: v.lang as "en" | "fr", timeZone: v.tz, numberFormat: v.num }, {
        onSuccess: () => { setSaved(v); setFieldErr({}); toast.success("Profile saved"); },
        onError: (e) => { if (e instanceof ApiError && e.isValidation) setFieldErr(e.fields); toast.error(e.message); },
      }); }} />

      <ModalShell open={emailOpen} onOpenChange={setEmailOpen}>
        <form onSubmit={(e) => { e.preventDefault(); changeEmail.mutate(newEmail, { onSuccess: () => { setPending(newEmail); setNewEmail(""); setEmailOpen(false); toast.success(`Confirm the change from ${user.email}`, { description: `Then verify ${newEmail}.` }); }, onError: (err) => toast.error(err.message) }); }}>
          <ModalHeader title="Change email" description="We'll send a link to the new address. Your email changes once you click it." />
          <div className="px-4 py-6 sm:px-6">
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">New email<Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="email" autoFocus /></label>
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => setEmailOpen(false)} />
            <Button type="submit" className="h-8 w-fit px-3" text="Send verification" disabled={!EMAIL.test(newEmail)} loading={changeEmail.isPending} />
          </ModalFooter>
        </form>
      </ModalShell>
    </div>
  );
}
