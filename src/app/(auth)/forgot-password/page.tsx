import type { Metadata } from "next";
import { ForgotForm } from "@/components/komputy/auth/reset-forms";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };
export default function ForgotPage() { return <ForgotForm />; }
