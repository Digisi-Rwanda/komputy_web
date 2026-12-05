import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/atoms/Button";
import { FormNotice } from "@/components/atoms/Form";
import { AuthShell } from "@/components/auth/AuthShell";
import { one } from "@/lib/auth/api";
import { AUTH_ERRORS, panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Sign-in problem · Komputy", robots: { index: false } };

async function Reason({ searchParams }: { searchParams: PageProps<"/auth/error">["searchParams"] }) {
  const code = one((await searchParams).code).replace(/[^\w-]/g, "").slice(0, 40);
  const r = AUTH_ERRORS[code];
  return (
    <div className="flex flex-col gap-6">
      <FormNotice>
        <strong className="block font-normal text-ink">{r?.title ?? "We couldn't sign you in"}</strong>
        {r?.text ?? "Your data is safe. Try again, and contact us if it keeps happening."}
        {!r && code && <span className="mt-2 block font-mono text-[0.72rem] uppercase text-muted">Ref: {code}</span>}
      </FormNotice>
      <ButtonLink href={r?.action[1] ?? "/sign-in"} arrow className="w-full">{r?.action[0] ?? "Try again"}</ButtonLink>
    </div>
  );
}

export default function Page({ searchParams }: PageProps<"/auth/error">) {
  return (
    <AuthShell eyebrow="Sign-in problem" title={["Something", "got in the way."]} panel={panels.error} alt="signIn">
      <Suspense><Reason searchParams={searchParams} /></Suspense>
    </AuthShell>
  );
}
