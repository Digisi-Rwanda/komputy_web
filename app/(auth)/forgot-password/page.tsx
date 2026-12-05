import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ResetForms";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Reset password · Komputy", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell eyebrow="Reset password" title={["Forgot your", "password?"]} panel={panels.reset} alt="signIn" lead="Enter your work email and we'll send you a reset link.">
      <ForgotForm />
    </AuthShell>
  );
}
